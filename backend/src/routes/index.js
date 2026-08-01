const express = require('express')
const { z } = require('zod')
const {
  roles,
  products,
  customers,
  stockMovements,
  cashSummary,
  draftInvoices,
} = require('../data')

const router = express.Router()

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', module: 'pos-api' })
})

router.get('/auth/roles', (_req, res) => {
  res.json({ data: roles })
})

router.get('/products', (_req, res) => {
  res.json({ data: products })
})

router.get('/inventory/stock-movements', (_req, res) => {
  res.json({ data: stockMovements })
})

router.get('/barcode/catalog', (_req, res) => {
  const data = products.map((product) => ({
    sku: product.sku,
    barcode: product.barcode,
    label: `${product.name} (${product.size}/${product.color})`,
  }))
  res.json({ data })
})

router.get('/customers', (_req, res) => {
  res.json({ data: customers })
})

router.get('/cash/summary', (_req, res) => {
  res.json({ data: cashSummary })
})

router.get('/invoices/drafts', (_req, res) => {
  res.json({ data: draftInvoices })
})

router.post('/billing/drafts', (req, res) => {
  const schema = z.object({
    customerId: z.string().optional(),
    paymentMode: z.enum(['cash', 'card', 'upi', 'split']).default('cash'),
    items: z.array(
      z.object({
        productId: z.string(),
        qty: z.number().int().positive(),
      }),
    ).min(1),
  })

  const parsed = schema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid draft payload', details: parsed.error.flatten() })
  }

  const lineItems = parsed.data.items.map((item) => {
    const product = products.find((p) => p.id === item.productId)
    return {
      ...item,
      unitPrice: product?.price ?? 0,
      lineTotal: (product?.price ?? 0) * item.qty,
    }
  })

  const subtotal = lineItems.reduce((sum, item) => sum + item.lineTotal, 0)
  const tax = +(subtotal * 0.12).toFixed(2)
  const total = +(subtotal + tax).toFixed(2)

  const draft = {
    id: `DRAFT-${Date.now()}`,
    ...parsed.data,
    lineItems,
    subtotal,
    tax,
    total,
    createdAt: new Date().toISOString(),
  }

  draftInvoices.unshift(draft)
  return res.status(201).json({ data: draft })
})

module.exports = router
