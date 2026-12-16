# Murali Electronics CRM (React + Python FastAPI + PostgreSQL)

Full-stack Storefront & WhatsApp Lead CRM tailored for **Murali Electronics** (4 Stores in Andhra Pradesh · 17 Trusted Brands · WhatsApp-first sales with store-team delivery, installation, and after-sales support).

## Tech Stack

- **Frontend:** React 18 + Vite (`frontend/`)
- **Backend:** Python + FastAPI + SQLAlchemy 2.0 + Pydantic v2 (`backend/`)
- **Database:** PostgreSQL 16 (`backend/schema.sql`, auto-initialized and seeded via `backend/app/seed.py`)

## Key Features

1. **Multi-Store Scope (4 AP Branches):** Nellore (Trunk Road), Tirupati (Air Bypass Road), Vijayawada (MG Road), Visakhapatnam (Dwaraka Nagar).
2. **Executive Dashboard:** Live PostgreSQL KPIs, WhatsApp sales funnel, category demand, branch performance comparison, and upcoming installations.
3. **WhatsApp Leads & Kanban Pipeline:** Drag-and-drop Kanban board + table view, slide-over Lead Drawer, automatic WhatsApp Store Quote composer (`wa.me`), activity timeline, and one-click conversion to Confirmed Store Orders.
4. **Customers Directory:** Customer profiles across AP cities with order count, total spend, loyalty tier, and direct WhatsApp chat links.
5. **Orders & Installation Tracker:** Track in-store payments (`In-Store UPI`, `In-Store Card`, `Cash on Delivery`, `Bajaj Finserv EMI`, `HDFC EasyEMI`), delivery status, installation status, assigned store installation crew, and printable Store Challans.
6. **After-Sales Care ("Help After You Buy"):** Preventive AC cleaning, warranty claims, and post-installation support tickets.
7. **Product Catalog & Store Pricing:** Mirrors the Murali Electronics storefront (Brands, `18% off` & `Price Drop` badges, SKUs like `PAN-S155I`, `HAI-S205I`, `BLS-S103I`), with live stock & price editing and one-click Quote Lead creation.

## Option 1: Run Everything with Docker Compose

```bash
docker compose up --build
```

- **React CRM Frontend:** http://localhost:3000
- **FastAPI Swagger Docs:** http://localhost:8000/docs
- **PostgreSQL:** `localhost:5432` (database `murali_electronics_crm`)

## Option 2: Run Locally (PostgreSQL + Python + Vite)

### 1. Start PostgreSQL
Create a database named `murali_electronics_crm` and user `murali_crm` (password `murali_crm_pass`), or point `DATABASE_URL` in `backend/.env` to your existing PostgreSQL instance.

### 2. Start Python FastAPI Backend
```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```
On startup, `app/main.py` automatically creates all PostgreSQL tables and seeds the 4 AP stores, appliance catalog, sample customers, WhatsApp leads, orders, and service tickets.

### 3. Start React Frontend
```bash
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173** (Vite automatically proxies `/api/*` requests to `http://localhost:8000`).
