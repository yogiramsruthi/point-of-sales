```mermaid
erDiagram
  roles ||--o{ users : assigns
  categories ||--o{ products : contains
  brands ||--o{ products : makes
  products ||--o{ product_variants : has
  stores ||--o{ inventory_stock : tracks
  product_variants ||--o{ inventory_stock : stocked_as
  inventory_movements }o--|| product_variants : moves
  inventory_movements }o--|| stores : at
  customers ||--o{ invoices : places
  users ||--o{ invoices : bills
  invoices ||--o{ invoice_items : contains
  invoice_items }o--|| product_variants : sells
  invoices ||--o{ invoice_payments : paid_by
  invoices ||--o{ returns : references
  suppliers ||--o{ purchase_orders : serves
  purchase_orders ||--o{ goods_receipts : received_as
  goods_receipts ||--o{ grn_items : includes
  stores ||--o{ cash_sessions : opens
  cash_sessions ||--o{ cash_transactions : has
```
