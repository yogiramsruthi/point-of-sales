const express = require('express');
const store = require('../store');
const { requireRole } = require('../middleware/auth');
const { calculateSaleTotals } = require('../services/pricing');

const router = express.Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'pos-api' });
});

router.post('/auth/login', (req, res) => {
  const { username, password } = req.body;
  const user = store.users.find((u) => u.username === username && u.password === password);

  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  return res.json({
    token: `mock-token-${user.id}`,
    user: { id: user.id, username: user.username, role: user.role }
  });
});

router.get('/products', requireRole(['Admin', 'Manager', 'Cashier', 'Staff']), (_req, res) => {
  res.json(store.products);
});

router.post('/products', requireRole(['Admin', 'Manager']), (req, res) => {
  const product = {
    id: store.products.length + 1,
    ...req.body,
    createdAt: new Date().toISOString()
  };

  store.products.push(product);
  res.status(201).json(product);
});

router.post('/barcodes/generate', requireRole(['Admin', 'Manager']), (req, res) => {
  const { sku, size, color } = req.body;
  const seed = `${sku || 'SKU'}-${size || 'NA'}-${color || 'NA'}-${Date.now()}`;
  const barcode = Buffer.from(seed).toString('base64').slice(0, 13).toUpperCase();
  res.status(201).json({ format: 'CODE128', barcode });
});

router.get('/customers', requireRole(['Admin', 'Manager', 'Cashier']), (_req, res) => {
  res.json(store.customers);
});

router.post('/customers', requireRole(['Admin', 'Manager']), (req, res) => {
  const customer = {
    id: store.customers.length + 1,
    loyaltyTier: 'Regular',
    defaultDiscountPercent: 0,
    ...req.body
  };
  store.customers.push(customer);
  res.status(201).json(customer);
});

router.post('/sales/hold', requireRole(['Admin', 'Manager', 'Cashier']), (req, res) => {
  const heldBill = {
    id: store.heldBills.length + 1,
    ...req.body,
    heldAt: new Date().toISOString()
  };
  store.heldBills.push(heldBill);
  res.status(201).json(heldBill);
});

router.get('/sales/hold/:id', requireRole(['Admin', 'Manager', 'Cashier']), (req, res) => {
  const heldBill = store.heldBills.find((bill) => bill.id === Number(req.params.id));
  if (!heldBill) {
    return res.status(404).json({ message: 'Held bill not found' });
  }
  return res.json(heldBill);
});

router.post('/sales/checkout', requireRole(['Admin', 'Manager', 'Cashier']), (req, res) => {
  const { items = [], customerId, billDiscount = 0, paymentModes = [] } = req.body;
  const customer = store.customers.find((c) => c.id === Number(customerId));
  const customerDiscount = customer?.defaultDiscountPercent || 0;

  const totals = calculateSaleTotals({ items, billDiscount, customerDiscount });

  const sale = {
    id: store.sales.length + 1,
    invoiceNumber: `INV-${String(store.sales.length + 1).padStart(6, '0')}`,
    customerId: customer?.id || null,
    paymentModes,
    ...totals,
    createdAt: new Date().toISOString()
  };

  store.sales.push(sale);
  res.status(201).json(sale);
});

router.post('/purchases', requireRole(['Admin', 'Manager']), (req, res) => {
  const purchase = {
    id: store.purchases.length + 1,
    ...req.body,
    createdAt: new Date().toISOString()
  };
  store.purchases.push(purchase);
  res.status(201).json(purchase);
});

router.post('/cash/open', requireRole(['Admin', 'Manager', 'Cashier']), (req, res) => {
  const session = {
    id: store.cashSessions.length + 1,
    status: 'OPEN',
    openedAt: new Date().toISOString(),
    openingAmount: Number(req.body.openingAmount || 0),
    transactions: []
  };
  store.cashSessions.push(session);
  res.status(201).json(session);
});

router.post('/cash/:id/close', requireRole(['Admin', 'Manager', 'Cashier']), (req, res) => {
  const session = store.cashSessions.find((s) => s.id === Number(req.params.id));
  if (!session) {
    return res.status(404).json({ message: 'Cash session not found' });
  }
  session.status = 'CLOSED';
  session.closedAt = new Date().toISOString();
  session.closingAmount = Number(req.body.closingAmount || 0);
  session.discrepancy = Number((session.closingAmount - session.openingAmount).toFixed(2));
  return res.json(session);
});

router.get('/reports/dashboard', requireRole(['Admin', 'Manager']), (_req, res) => {
  const todaySales = store.sales.reduce((sum, sale) => sum + sale.grandTotal, 0);
  res.json({
    todaySales,
    salesCount: store.sales.length,
    productsCount: store.products.length,
    lowStockCount: store.products.filter((p) => Number(p.stock || 0) <= Number(p.lowStockThreshold || 0)).length
  });
});

module.exports = router;
