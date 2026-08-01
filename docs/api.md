# POS API (v1) structure

Base URL: `/api/v1`

## Auth & roles
- `POST /auth/login`

## Product/Inventory
- `GET /products`
- `POST /products`
- `POST /barcodes/generate`
- `POST /inventory/adjustments` (planned next)
- `GET /inventory/low-stock` (planned next)

## Billing
- `POST /sales/checkout`
- `POST /sales/hold`
- `GET /sales/hold/:id`
- `POST /sales/returns` (planned next)
- `GET /sales/:invoiceNumber/reprint` (planned next)

## Cash management
- `POST /cash/open`
- `POST /cash/:id/close`

## Customers & discounts
- `GET /customers`
- `POST /customers`
- `PATCH /customers/:id/discount` (planned next)

## Purchases
- `POST /purchases`
- `POST /purchases/grn` (planned next)

## Reports
- `GET /reports/dashboard`
- `GET /reports/sales` (planned next)
- `GET /reports/pnl` (planned next)

## Offline sync contract
- `POST /sync/pending-sales` (planned next)

## Thermal print contract
- `POST /print/receipt` (planned for Electron runtime)
