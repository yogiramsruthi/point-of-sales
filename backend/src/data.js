const roles = ['Admin', 'Manager', 'Cashier', 'Staff']

const products = [
  { id: 'p-1', sku: 'MTS-BLK-S', name: 'Men Crew T-Shirt', size: 'S', color: 'Black', price: 699, stock: 14, barcode: '8901000000012' },
  { id: 'p-2', sku: 'WSH-BLU-M', name: 'Women Casual Shirt', size: 'M', color: 'Blue', price: 1199, stock: 11, barcode: '8901000000029' },
  { id: 'p-3', sku: 'MTR-GRY-32', name: 'Men Slim Trouser', size: '32', color: 'Grey', price: 1599, stock: 8, barcode: '8901000000036' },
]

const customers = [
  { id: 'c-1', name: 'Asha N', phone: '+91 9000001001', tier: 'Silver', defaultDiscount: 5 },
  { id: 'c-2', name: 'Ravi K', phone: '+91 9000001002', tier: 'Gold', defaultDiscount: 8 },
]

const stockMovements = [
  { id: 'sm-1', sku: 'MTS-BLK-S', type: 'IN', qty: 20, note: 'opening stock' },
  { id: 'sm-2', sku: 'MTS-BLK-S', type: 'OUT', qty: 6, note: 'sales' },
]

const cashSummary = {
  status: 'open',
  openingBalance: 5000,
  expectedClosing: 17420,
  expenses: 850,
}

const draftInvoices = []

module.exports = {
  roles,
  products,
  customers,
  stockMovements,
  cashSummary,
  draftInvoices,
}
