# Point of Sales Web App (Garments)

Production-oriented POS foundation for a garments store, designed for web-first usage (mobile + desktop) and future Electron packaging.

## Implemented foundation

### Frontend (React + Tailwind)
- Responsive POS shell with primary navigation:
  - Dashboard
  - Billing
  - Inventory
  - Customers
  - Cash
  - Auth scaffold
- End-to-end starter flow:
  - Browse products in Billing
  - Add by click or barcode input
  - Edit quantity, compute subtotal/tax/total
  - Hold and resume draft bills
- Offline-first starter:
  - Cart and held drafts persisted to IndexedDB (`idb-keyval`)
- Touch-friendly UI with Tailwind utility styling

### Backend (Node.js + Express)
- Starter REST API scaffold with module-oriented routes:
  - `/api/health`
  - `/api/auth/roles`
  - `/api/products`
  - `/api/inventory/stock-movements`
  - `/api/barcode/catalog`
  - `/api/customers`
  - `/api/cash/summary`
  - `/api/invoices/drafts`
  - `POST /api/billing/drafts`
- In-memory sample data to keep the app immediately usable

### Database design
- Relational SQL schema scaffold at:
  - `/home/runner/work/point-of-sales/point-of-sales/backend/db/schema.sql`
- Covers users/roles, products/variants, stock movements, customers, invoices/items/payments, and cash sessions/entries.

## Project structure

- `/home/runner/work/point-of-sales/point-of-sales/frontend` – React app (Vite)
- `/home/runner/work/point-of-sales/point-of-sales/backend` – Express API
- `/home/runner/work/point-of-sales/point-of-sales/backend/db/schema.sql` – relational schema starter

## Run locally

### Frontend
```bash
cd /home/runner/work/point-of-sales/point-of-sales/frontend
npm install
npm run dev
```

### Backend
```bash
cd /home/runner/work/point-of-sales/point-of-sales/backend
npm install
npm run dev
```

Frontend default: `http://localhost:5173`  
Backend default: `http://localhost:4000`

## Build

```bash
cd /home/runner/work/point-of-sales/point-of-sales/frontend
npm run build
```

## Extension roadmap

- Replace in-memory API data with PostgreSQL/MySQL using the provided schema.
- Add full barcode camera scanning, printer adapters (ESC/POS), and receipt formatting service.
- Wire role-based authentication and authorization policies.
- Add sync queue for bidirectional offline/online reconciliation.
- Add Electron wrapper around the frontend/backend runtime for Windows packaging.
