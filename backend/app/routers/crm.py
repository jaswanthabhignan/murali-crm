from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload, selectinload

from app.database import get_db
from app.models import (
    Customer,
    Lead,
    LeadActivity,
    Order,
    Product,
    ServiceTicket,
    Store,
)
from app.schemas import (
    CustomerCreate,
    CustomerOut,
    CustomerUpdate,
    DashboardSummary,
    LeadActivityCreate,
    LeadActivityOut,
    LeadConvertRequest,
    LeadCreate,
    LeadOut,
    LeadUpdate,
    OrderCreate,
    OrderOut,
    OrderUpdate,
    ProductOut,
    ProductUpdate,
    ServiceTicketCreate,
    ServiceTicketOut,
    ServiceTicketUpdate,
    StageMetric,
    StoreMetric,
    StoreOut,
)
from app.seed import seed_database

router = APIRouter(prefix="/api", tags=["Murali Electronics CRM"])

STAGE_LABELS = [
    ("new_whatsapp", "New WhatsApp Inquiry"),
    ("quote_sent", "Store Quote Sent"),
    ("store_visit", "Store Visit / Demo"),
    ("negotiation", "Discount & EMI Review"),
    ("won", "Confirmed Store Order"),
]


def _enrich_customer(customer: Customer) -> CustomerOut:
    orders = customer.orders or []
    leads = customer.leads or []
    active_leads = [l for l in leads if l.stage not in ("won", "lost")]
    return CustomerOut(
        id=customer.id,
        name=customer.name,
        phone=customer.phone,
        whatsapp_number=customer.whatsapp_number,
        email=customer.email,
        city=customer.city,
        address=customer.address,
        preferred_store_id=customer.preferred_store_id,
        loyalty_tier=customer.loyalty_tier,
        created_at=customer.created_at,
        total_orders=len(orders),
        total_spend=sum(o.final_price for o in orders),
        active_leads_count=len(active_leads),
    )


def _lead_query(db: Session):
    return db.query(Lead).options(
        joinedload(Lead.customer).selectinload(Customer.orders),
        joinedload(Lead.customer).selectinload(Customer.leads),
        joinedload(Lead.store),
        joinedload(Lead.product),
        selectinload(Lead.activities),
    )


def _serialize_lead(lead: Lead) -> LeadOut:
    return LeadOut(
        id=lead.id,
        lead_code=lead.lead_code,
        customer_id=lead.customer_id,
        store_id=lead.store_id,
        product_id=lead.product_id,
        stage=lead.stage,
        priority=lead.priority,
        source=lead.source,
        quoted_price=lead.quoted_price,
        installation_fee=lead.installation_fee,
        discount_note=lead.discount_note,
        assigned_to=lead.assigned_to,
        next_followup_at=lead.next_followup_at,
        notes=lead.notes,
        created_at=lead.created_at,
        updated_at=lead.updated_at,
        customer=_enrich_customer(lead.customer),
        store=StoreOut.model_validate(lead.store),
        product=ProductOut.model_validate(lead.product) if lead.product else None,
        activities=[LeadActivityOut.model_validate(a) for a in lead.activities],
    )


def _serialize_order(order: Order) -> OrderOut:
    return OrderOut(
        id=order.id,
        order_number=order.order_number,
        lead_id=order.lead_id,
        customer_id=order.customer_id,
        store_id=order.store_id,
        product_id=order.product_id,
        final_price=order.final_price,
        installation_fee=order.installation_fee,
        payment_mode=order.payment_mode,
        payment_status=order.payment_status,
        delivery_status=order.delivery_status,
        installation_status=order.installation_status,
        installation_date=order.installation_date,
        technician_name=order.technician_name,
        serial_number=order.serial_number,
        created_at=order.created_at,
        customer=_enrich_customer(order.customer),
        store=StoreOut.model_validate(order.store),
        product=ProductOut.model_validate(order.product),
    )


def _serialize_ticket(ticket: ServiceTicket) -> ServiceTicketOut:
    return ServiceTicketOut(
        id=ticket.id,
        ticket_number=ticket.ticket_number,
        customer_id=ticket.customer_id,
        order_id=ticket.order_id,
        store_id=ticket.store_id,
        product_id=ticket.product_id,
        issue_category=ticket.issue_category,
        description=ticket.description,
        priority=ticket.priority,
        status=ticket.status,
        assigned_technician=ticket.assigned_technician,
        resolution_notes=ticket.resolution_notes,
        created_at=ticket.created_at,
        updated_at=ticket.updated_at,
        customer=_enrich_customer(ticket.customer),
        store=StoreOut.model_validate(ticket.store),
        product=ProductOut.model_validate(ticket.product),
    )


@router.get("/health")
def health_check(db: Session = Depends(get_db)) -> dict[str, str]:
    db.query(Store).first()
    return {"status": "ok", "database": "postgresql", "service": "murali-electronics-crm"}


@router.get("/stores", response_model=list[StoreOut])
def list_stores(db: Session = Depends(get_db)) -> list[StoreOut]:
    stores = db.query(Store).order_by(Store.name).all()
    return [StoreOut.model_validate(s) for s in stores]


@router.get("/dashboard", response_model=DashboardSummary)
def get_dashboard(
    store_id: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> DashboardSummary:
    leads_q = db.query(Lead).options(joinedload(Lead.product))
    orders_q = db.query(Order)
    tickets_q = db.query(ServiceTicket)

    if store_id and store_id != "all":
        leads_q = leads_q.filter(Lead.store_id == store_id)
        orders_q = orders_q.filter(Order.store_id == store_id)
        tickets_q = tickets_q.filter(ServiceTicket.store_id == store_id)

    leads = leads_q.all()
    orders = orders_q.all()
    tickets = tickets_q.all()

    active_leads = [l for l in leads if l.stage not in ("won", "lost")]
    won_leads = [l for l in leads if l.stage == "won"]
    total_decided = len(won_leads) + len([l for l in leads if l.stage == "lost"])
    conversion_rate = round((len(won_leads) / len(leads) * 100), 1) if leads else 0.0
    if total_decided > 0 and len(leads) > 0:
        conversion_rate = round((len(won_leads) / len(leads)) * 100, 1)

    stage_breakdown = []
    for stage_key, stage_label in STAGE_LABELS:
        matched = [l for l in leads if l.stage == stage_key]
        stage_breakdown.append(
            StageMetric(
                stage=stage_key,
                label=stage_label,
                count=len(matched),
                value=sum(l.quoted_price for l in matched),
            )
        )

    all_stores = db.query(Store).all()
    all_leads = db.query(Lead).all()
    all_orders = db.query(Order).all()
    all_tickets = db.query(ServiceTicket).all()

    store_performance = []
    for st in all_stores:
        st_leads = [l for l in all_leads if l.store_id == st.id and l.stage not in ("won", "lost")]
        st_orders = [o for o in all_orders if o.store_id == st.id]
        st_tickets = [t for t in all_tickets if t.store_id == st.id and t.status != "resolved"]
        store_performance.append(
            StoreMetric(
                store_id=st.id,
                store_name=st.name,
                city=st.city,
                active_leads=len(st_leads),
                pipeline_value=sum(l.quoted_price for l in st_leads),
                confirmed_orders=len(st_orders),
                revenue=sum(o.final_price for o in st_orders),
                pending_installs=len([o for o in st_orders if o.installation_status != "Installed"]),
                open_tickets=len(st_tickets),
            )
        )

    category_map: dict[str, dict[str, Any]] = {}
    for lead in leads:
        cat = lead.product.category if lead.product else "General Inquiry"
        if cat not in category_map:
            category_map[cat] = {"category": cat, "leads": 0, "value": 0}
        category_map[cat]["leads"] += 1
        category_map[cat]["value"] += lead.quoted_price

    return DashboardSummary(
        active_leads=len(active_leads),
        pipeline_value=sum(l.quoted_price for l in active_leads),
        won_orders_count=len(orders),
        confirmed_revenue=sum(o.final_price for o in orders),
        pending_installs=len([o for o in orders if o.installation_status != "Installed"]),
        open_tickets=len([t for t in tickets if t.status != "resolved"]),
        conversion_rate=conversion_rate,
        stage_breakdown=stage_breakdown,
        store_performance=store_performance,
        category_demand=sorted(category_map.values(), key=lambda x: x["leads"], reverse=True),
    )


# --------------------------------------------------------------------------
# Products Catalog
# --------------------------------------------------------------------------
@router.get("/products", response_model=list[ProductOut])
def list_products(
    category: str | None = Query(default=None),
    brand: str | None = Query(default=None),
    q: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[ProductOut]:
    query = db.query(Product)
    if category and category != "All":
        query = query.filter(Product.category == category)
    if brand and brand != "All":
        query = query.filter(Product.brand == brand)
    if q:
        pattern = f"%{q.strip()}%"
        query = query.filter(
            or_(
                Product.name.ilike(pattern),
                Product.sku.ilike(pattern),
                Product.model_code.ilike(pattern),
                Product.brand.ilike(pattern),
                Product.subcategory.ilike(pattern),
            )
        )
    products = query.order_by(Product.category, Product.id).all()
    return [ProductOut.model_validate(p) for p in products]


@router.patch("/products/{product_id}", response_model=ProductOut)
def update_product(
    product_id: int,
    payload: ProductUpdate,
    db: Session = Depends(get_db),
) -> ProductOut:
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(product, field, value)

    if payload.store_price is not None and product.mrp > 0 and payload.discount_percent is None:
        product.discount_percent = max(0, round(((product.mrp - product.store_price) / product.mrp) * 100))

    db.commit()
    db.refresh(product)
    return ProductOut.model_validate(product)


# --------------------------------------------------------------------------
# Customers
# --------------------------------------------------------------------------
@router.get("/customers", response_model=list[CustomerOut])
def list_customers(
    store_id: str | None = Query(default=None),
    q: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[CustomerOut]:
    query = db.query(Customer).options(
        selectinload(Customer.orders),
        selectinload(Customer.leads),
    )
    if store_id and store_id != "all":
        query = query.filter(Customer.preferred_store_id == store_id)
    if q:
        pattern = f"%{q.strip()}%"
        query = query.filter(
            or_(
                Customer.name.ilike(pattern),
                Customer.phone.ilike(pattern),
                Customer.city.ilike(pattern),
            )
        )
    customers = query.order_by(Customer.created_at.desc()).all()
    return [_enrich_customer(c) for c in customers]


@router.post("/customers", response_model=CustomerOut, status_code=201)
def create_customer(payload: CustomerCreate, db: Session = Depends(get_db)) -> CustomerOut:
    store = db.query(Store).filter(Store.id == payload.preferred_store_id).first()
    if not store:
        raise HTTPException(status_code=400, detail="Invalid preferred_store_id")

    digits = "".join(ch for ch in payload.phone if ch.isdigit())
    wa_num = payload.whatsapp_number or (digits if digits.startswith("91") else f"91{digits[-10:]}")

    customer = Customer(
        name=payload.name.strip(),
        phone=payload.phone.strip(),
        whatsapp_number=wa_num,
        email=payload.email,
        city=payload.city.strip(),
        address=payload.address.strip(),
        preferred_store_id=payload.preferred_store_id,
        loyalty_tier=payload.loyalty_tier,
    )
    db.add(customer)
    db.commit()
    db.refresh(customer)
    return _enrich_customer(customer)


@router.patch("/customers/{customer_id}", response_model=CustomerOut)
def update_customer(
    customer_id: int,
    payload: CustomerUpdate,
    db: Session = Depends(get_db),
) -> CustomerOut:
    customer = (
        db.query(Customer)
        .options(selectinload(Customer.orders), selectinload(Customer.leads))
        .filter(Customer.id == customer_id)
        .first()
    )
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(customer, field, value)

    db.commit()
    db.refresh(customer)
    return _enrich_customer(customer)


# --------------------------------------------------------------------------
# WhatsApp Leads & Pipeline
# --------------------------------------------------------------------------
@router.get("/leads", response_model=list[LeadOut])
def list_leads(
    store_id: str | None = Query(default=None),
    stage: str | None = Query(default=None),
    q: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[LeadOut]:
    query = _lead_query(db)
    if store_id and store_id != "all":
        query = query.filter(Lead.store_id == store_id)
    if stage and stage != "all":
        query = query.filter(Lead.stage == stage)

    leads = query.order_by(Lead.updated_at.desc()).all()
    if q:
        needle = q.strip().lower()
        leads = [
            l
            for l in leads
            if needle in l.lead_code.lower()
            or needle in l.customer.name.lower()
            or needle in l.customer.phone.lower()
            or (l.product and (needle in l.product.name.lower() or needle in l.product.sku.lower()))
        ]
    return [_serialize_lead(l) for l in leads]


@router.post("/leads", response_model=LeadOut, status_code=201)
def create_lead(payload: LeadCreate, db: Session = Depends(get_db)) -> LeadOut:
    store = db.query(Store).filter(Store.id == payload.store_id).first()
    if not store:
        raise HTTPException(status_code=400, detail="Invalid store_id")

    customer: Customer | None = None
    if payload.customer_id:
        customer = db.query(Customer).filter(Customer.id == payload.customer_id).first()
        if not customer:
            raise HTTPException(status_code=404, detail="Customer not found")
    else:
        if not payload.customer_name or not payload.customer_phone:
            raise HTTPException(
                status_code=400,
                detail="Provide customer_id or both customer_name and customer_phone",
            )
        digits = "".join(ch for ch in payload.customer_phone if ch.isdigit())
        wa_num = digits if digits.startswith("91") else f"91{digits[-10:]}"
        customer = Customer(
            name=payload.customer_name.strip(),
            phone=payload.customer_phone.strip(),
            whatsapp_number=wa_num,
            city=(payload.customer_city or store.city).strip(),
            preferred_store_id=store.id,
            loyalty_tier="Standard",
        )
        db.add(customer)
        db.flush()

    product: Product | None = None
    if payload.product_id:
        product = db.query(Product).filter(Product.id == payload.product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")

    quoted_price = payload.quoted_price or (product.store_price if product else 0)
    install_fee = (
        payload.installation_fee
        if payload.installation_fee is not None
        else (product.default_install_fee if product else 0)
    )
    next_num = (db.query(Lead).count() or 0) + 1041
    lead_code = f"ME-LD-{next_num}"
    while db.query(Lead).filter(Lead.lead_code == lead_code).first():
        next_num += 1
        lead_code = f"ME-LD-{next_num}"

    lead = Lead(
        lead_code=lead_code,
        customer_id=customer.id,
        store_id=store.id,
        product_id=product.id if product else None,
        stage=payload.stage,
        priority=payload.priority,
        source=payload.source,
        quoted_price=quoted_price,
        installation_fee=install_fee,
        discount_note=payload.discount_note,
        assigned_to=payload.assigned_to,
        next_followup_at=payload.next_followup_at,
        notes=payload.notes,
    )
    db.add(lead)
    db.flush()

    db.add(
        LeadActivity(
            lead_id=lead.id,
            activity_type="whatsapp" if "WhatsApp" in payload.source else "note",
            message=f"Lead created via {payload.source} for {product.name if product else 'General appliance inquiry'}.",
            created_by=payload.assigned_to or "Store Desk",
        )
    )
    db.commit()

    created = _lead_query(db).filter(Lead.id == lead.id).first()
    return _serialize_lead(created)


@router.patch("/leads/{lead_id}", response_model=LeadOut)
def update_lead(
    lead_id: int,
    payload: LeadUpdate,
    db: Session = Depends(get_db),
) -> LeadOut:
    lead = _lead_query(db).filter(Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")

    previous_stage = lead.stage
    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(lead, field, value)

    if payload.stage and payload.stage != previous_stage:
        db.add(
            LeadActivity(
                lead_id=lead.id,
                activity_type="stage_change",
                message=f"Stage updated from '{previous_stage}' to '{payload.stage}'.",
                created_by=lead.assigned_to,
            )
        )

    db.commit()
    refreshed = _lead_query(db).filter(Lead.id == lead_id).first()
    return _serialize_lead(refreshed)


@router.delete("/leads/{lead_id}", status_code=204)
def delete_lead(lead_id: int, db: Session = Depends(get_db)) -> None:
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    db.delete(lead)
    db.commit()


@router.post("/leads/{lead_id}/activities", response_model=LeadActivityOut, status_code=201)
def add_lead_activity(
    lead_id: int,
    payload: LeadActivityCreate,
    db: Session = Depends(get_db),
) -> LeadActivityOut:
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")

    activity = LeadActivity(
        lead_id=lead.id,
        activity_type=payload.activity_type,
        message=payload.message.strip(),
        created_by=payload.created_by.strip(),
    )
    lead.updated_at = datetime.now(timezone.utc)
    db.add(activity)
    db.commit()
    db.refresh(activity)
    return LeadActivityOut.model_validate(activity)


@router.post("/leads/{lead_id}/convert", response_model=OrderOut, status_code=201)
def convert_lead_to_order(
    lead_id: int,
    payload: LeadConvertRequest,
    db: Session = Depends(get_db),
) -> OrderOut:
    lead = _lead_query(db).filter(Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    if not lead.product_id:
        raise HTTPException(status_code=400, detail="Assign a product to the lead before converting")

    next_ord_num = (db.query(Order).count() or 0) + 79
    order_number = f"ME-ORD-2026-{next_ord_num:03d}"
    while db.query(Order).filter(Order.order_number == order_number).first():
        next_ord_num += 1
        order_number = f"ME-ORD-2026-{next_ord_num:03d}"

    order = Order(
        order_number=order_number,
        lead_id=lead.id,
        customer_id=lead.customer_id,
        store_id=lead.store_id,
        product_id=lead.product_id,
        final_price=payload.final_price if payload.final_price is not None else lead.quoted_price,
        installation_fee=(
            payload.installation_fee if payload.installation_fee is not None else lead.installation_fee
        ),
        payment_mode=payload.payment_mode,
        payment_status=payload.payment_status,
        delivery_status="Pending Dispatch",
        installation_status="Scheduled",
        installation_date=payload.installation_date,
        technician_name=payload.technician_name,
    )
    lead.stage = "won"
    lead.next_followup_at = "Converted"
    db.add(order)
    db.add(
        LeadActivity(
            lead_id=lead.id,
            activity_type="stage_change",
            message=f"Converted to Confirmed Store Order {order_number} ({payload.payment_mode}).",
            created_by=lead.assigned_to,
        )
    )
    db.commit()

    created_order = (
        db.query(Order)
        .options(
            joinedload(Order.customer).selectinload(Customer.orders),
            joinedload(Order.customer).selectinload(Customer.leads),
            joinedload(Order.store),
            joinedload(Order.product),
        )
        .filter(Order.id == order.id)
        .first()
    )
    return _serialize_order(created_order)


# --------------------------------------------------------------------------
# Orders & Installations
# --------------------------------------------------------------------------
@router.get("/orders", response_model=list[OrderOut])
def list_orders(
    store_id: str | None = Query(default=None),
    installation_status: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[OrderOut]:
    query = db.query(Order).options(
        joinedload(Order.customer).selectinload(Customer.orders),
        joinedload(Order.customer).selectinload(Customer.leads),
        joinedload(Order.store),
        joinedload(Order.product),
    )
    if store_id and store_id != "all":
        query = query.filter(Order.store_id == store_id)
    if installation_status and installation_status != "all":
        query = query.filter(Order.installation_status == installation_status)

    orders = query.order_by(Order.created_at.desc()).all()
    return [_serialize_order(o) for o in orders]


@router.post("/orders", response_model=OrderOut, status_code=201)
def create_order(payload: OrderCreate, db: Session = Depends(get_db)) -> OrderOut:
    next_ord_num = (db.query(Order).count() or 0) + 79
    order_number = f"ME-ORD-2026-{next_ord_num:03d}"
    while db.query(Order).filter(Order.order_number == order_number).first():
        next_ord_num += 1
        order_number = f"ME-ORD-2026-{next_ord_num:03d}"

    order = Order(
        order_number=order_number,
        **payload.model_dump(),
    )
    db.add(order)
    db.commit()

    created = (
        db.query(Order)
        .options(
            joinedload(Order.customer).selectinload(Customer.orders),
            joinedload(Order.customer).selectinload(Customer.leads),
            joinedload(Order.store),
            joinedload(Order.product),
        )
        .filter(Order.id == order.id)
        .first()
    )
    return _serialize_order(created)


@router.patch("/orders/{order_id}", response_model=OrderOut)
def update_order(
    order_id: int,
    payload: OrderUpdate,
    db: Session = Depends(get_db),
) -> OrderOut:
    order = (
        db.query(Order)
        .options(
            joinedload(Order.customer).selectinload(Customer.orders),
            joinedload(Order.customer).selectinload(Customer.leads),
            joinedload(Order.store),
            joinedload(Order.product),
        )
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(order, field, value)

    db.commit()
    db.refresh(order)
    return _serialize_order(order)


# --------------------------------------------------------------------------
# After-Sales Care ("Help After You Buy")
# --------------------------------------------------------------------------
@router.get("/tickets", response_model=list[ServiceTicketOut])
def list_tickets(
    store_id: str | None = Query(default=None),
    status: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[ServiceTicketOut]:
    query = db.query(ServiceTicket).options(
        joinedload(ServiceTicket.customer).selectinload(Customer.orders),
        joinedload(ServiceTicket.customer).selectinload(Customer.leads),
        joinedload(ServiceTicket.store),
        joinedload(ServiceTicket.product),
    )
    if store_id and store_id != "all":
        query = query.filter(ServiceTicket.store_id == store_id)
    if status and status != "all":
        query = query.filter(ServiceTicket.status == status)

    tickets = query.order_by(ServiceTicket.created_at.desc()).all()
    return [_serialize_ticket(t) for t in tickets]


@router.post("/tickets", response_model=ServiceTicketOut, status_code=201)
def create_ticket(
    payload: ServiceTicketCreate,
    db: Session = Depends(get_db),
) -> ServiceTicketOut:
    next_num = (db.query(ServiceTicket).count() or 0) + 405
    ticket_number = f"ME-SRV-{next_num}"
    while db.query(ServiceTicket).filter(ServiceTicket.ticket_number == ticket_number).first():
        next_num += 1
        ticket_number = f"ME-SRV-{next_num}"

    ticket = ServiceTicket(
        ticket_number=ticket_number,
        customer_id=payload.customer_id,
        order_id=payload.order_id,
        store_id=payload.store_id,
        product_id=payload.product_id,
        issue_category=payload.issue_category,
        description=payload.description,
        priority=payload.priority,
        assigned_technician=payload.assigned_technician,
    )
    db.add(ticket)
    db.commit()

    created = (
        db.query(ServiceTicket)
        .options(
            joinedload(ServiceTicket.customer).selectinload(Customer.orders),
            joinedload(ServiceTicket.customer).selectinload(Customer.leads),
            joinedload(ServiceTicket.store),
            joinedload(ServiceTicket.product),
        )
        .filter(ServiceTicket.id == ticket.id)
        .first()
    )
    return _serialize_ticket(created)


@router.patch("/tickets/{ticket_id}", response_model=ServiceTicketOut)
def update_ticket(
    ticket_id: int,
    payload: ServiceTicketUpdate,
    db: Session = Depends(get_db),
) -> ServiceTicketOut:
    ticket = (
        db.query(ServiceTicket)
        .options(
            joinedload(ServiceTicket.customer).selectinload(Customer.orders),
            joinedload(ServiceTicket.customer).selectinload(Customer.leads),
            joinedload(ServiceTicket.store),
            joinedload(ServiceTicket.product),
        )
        .filter(ServiceTicket.id == ticket_id)
        .first()
    )
    if not ticket:
        raise HTTPException(status_code=404, detail="Service ticket not found")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(ticket, field, value)

    db.commit()
    db.refresh(ticket)
    return _serialize_ticket(ticket)


@router.post("/admin/reset-demo")
def reset_demo_data(db: Session = Depends(get_db)) -> dict[str, str]:
    seed_database(db, force=True)
    return {"status": "reset", "message": "PostgreSQL database re-seeded with Murali Electronics demo data."}
