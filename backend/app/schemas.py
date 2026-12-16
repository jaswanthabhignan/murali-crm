from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class StoreOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    city: str
    address: str
    phone: str
    whatsapp_number: str
    manager_name: str
    timings: str
    staff_roster: list[dict[str, str]]
    is_active: bool


class ProductBase(BaseModel):
    sku: str
    model_code: str
    name: str
    brand: str
    category: str
    subcategory: str
    specs: list[str] = Field(default_factory=list)
    store_price: int
    mrp: int
    discount_percent: int = 0
    is_price_drop: bool = False
    stock_by_store: dict[str, int] = Field(default_factory=dict)
    warranty_summary: str = "1 Year Brand Warranty"
    default_install_fee: int = 0


class ProductUpdate(BaseModel):
    store_price: int | None = None
    mrp: int | None = None
    discount_percent: int | None = None
    is_price_drop: bool | None = None
    stock_by_store: dict[str, int] | None = None


class ProductOut(ProductBase):
    model_config = ConfigDict(from_attributes=True)
    id: int


class CustomerCreate(BaseModel):
    name: str
    phone: str
    whatsapp_number: str | None = None
    email: str | None = None
    city: str
    address: str = ""
    preferred_store_id: str
    loyalty_tier: str = "Standard"


class CustomerUpdate(BaseModel):
    name: str | None = None
    phone: str | None = None
    whatsapp_number: str | None = None
    email: str | None = None
    city: str | None = None
    address: str | None = None
    preferred_store_id: str | None = None
    loyalty_tier: str | None = None


class CustomerOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    phone: str
    whatsapp_number: str
    email: str | None
    city: str
    address: str
    preferred_store_id: str
    loyalty_tier: str
    created_at: datetime
    total_orders: int = 0
    total_spend: int = 0
    active_leads_count: int = 0


class LeadActivityCreate(BaseModel):
    activity_type: str = "note"
    message: str
    created_by: str = "Store Executive"


class LeadActivityOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    lead_id: int
    activity_type: str
    message: str
    created_by: str
    created_at: datetime


class LeadCreate(BaseModel):
    customer_id: int | None = None
    customer_name: str | None = None
    customer_phone: str | None = None
    customer_city: str | None = None
    store_id: str
    product_id: int | None = None
    stage: str = "new_whatsapp"
    priority: str = "warm"
    source: str = "WhatsApp Storefront"
    quoted_price: int = 0
    installation_fee: int = 0
    discount_note: str = "Indicative store offer"
    assigned_to: str = "Store Desk"
    next_followup_at: str = ""
    notes: str = ""


class LeadUpdate(BaseModel):
    store_id: str | None = None
    product_id: int | None = None
    stage: str | None = None
    priority: str | None = None
    source: str | None = None
    quoted_price: int | None = None
    installation_fee: int | None = None
    discount_note: str | None = None
    assigned_to: str | None = None
    next_followup_at: str | None = None
    notes: str | None = None


class LeadConvertRequest(BaseModel):
    final_price: int | None = None
    installation_fee: int | None = None
    payment_mode: str = "In-Store UPI"
    payment_status: str = "Paid at Store"
    installation_date: str = ""
    technician_name: str = "Store Installation Team"


class LeadOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    lead_code: str
    customer_id: int
    store_id: str
    product_id: int | None
    stage: str
    priority: str
    source: str
    quoted_price: int
    installation_fee: int
    discount_note: str
    assigned_to: str
    next_followup_at: str
    notes: str
    created_at: datetime
    updated_at: datetime
    customer: CustomerOut
    store: StoreOut
    product: ProductOut | None
    activities: list[LeadActivityOut] = Field(default_factory=list)


class OrderCreate(BaseModel):
    lead_id: int | None = None
    customer_id: int
    store_id: str
    product_id: int
    final_price: int
    installation_fee: int = 0
    payment_mode: str = "In-Store UPI"
    payment_status: str = "Paid at Store"
    delivery_status: str = "Pending Dispatch"
    installation_status: str = "Scheduled"
    installation_date: str = ""
    technician_name: str = "Store Installation Team"
    serial_number: str = ""


class OrderUpdate(BaseModel):
    payment_mode: str | None = None
    payment_status: str | None = None
    delivery_status: str | None = None
    installation_status: str | None = None
    installation_date: str | None = None
    technician_name: str | None = None
    serial_number: str | None = None


class OrderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    order_number: str
    lead_id: int | None
    customer_id: int
    store_id: str
    product_id: int
    final_price: int
    installation_fee: int
    payment_mode: str
    payment_status: str
    delivery_status: str
    installation_status: str
    installation_date: str
    technician_name: str
    serial_number: str
    created_at: datetime
    customer: CustomerOut
    store: StoreOut
    product: ProductOut


class ServiceTicketCreate(BaseModel):
    customer_id: int
    order_id: int | None = None
    store_id: str
    product_id: int
    issue_category: str
    description: str
    priority: str = "normal"
    assigned_technician: str = "Store Service Desk"


class ServiceTicketUpdate(BaseModel):
    status: str | None = None
    priority: str | None = None
    assigned_technician: str | None = None
    resolution_notes: str | None = None


class ServiceTicketOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    ticket_number: str
    customer_id: int
    order_id: int | None
    store_id: str
    product_id: int
    issue_category: str
    description: str
    priority: str
    status: str
    assigned_technician: str
    resolution_notes: str
    created_at: datetime
    updated_at: datetime
    customer: CustomerOut
    store: StoreOut
    product: ProductOut


class StoreMetric(BaseModel):
    store_id: str
    store_name: str
    city: str
    active_leads: int
    pipeline_value: int
    confirmed_orders: int
    revenue: int
    pending_installs: int
    open_tickets: int


class StageMetric(BaseModel):
    stage: str
    label: str
    count: int
    value: int


class DashboardSummary(BaseModel):
    active_leads: int
    pipeline_value: int
    won_orders_count: int
    confirmed_revenue: int
    pending_installs: int
    open_tickets: int
    conversion_rate: float
    stage_breakdown: list[StageMetric]
    store_performance: list[StoreMetric]
    category_demand: list[dict[str, Any]]
