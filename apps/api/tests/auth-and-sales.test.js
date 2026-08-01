const request = require('supertest');
const app = require('../src/app');

describe('auth and sales flow', () => {
  it('requires role for protected routes', async () => {
    const response = await request(app).get('/api/v1/products');
    expect(response.status).toBe(401);
  });

  it('applies customer default discount at checkout', async () => {
    const customer = await request(app)
      .post('/api/v1/customers')
      .set('x-role', 'Manager')
      .send({ name: 'Alice', defaultDiscountPercent: 10 });

    const sale = await request(app)
      .post('/api/v1/sales/checkout')
      .set('x-role', 'Cashier')
      .send({
        customerId: customer.body.id,
        items: [{ quantity: 1, sellingPrice: 1000, discount: 0, taxRate: 0 }],
        billDiscount: 0,
        paymentModes: [{ mode: 'cash', amount: 900 }]
      });

    expect(sale.status).toBe(201);
    expect(sale.body.customerDiscountAmount).toBe(100);
    expect(sale.body.grandTotal).toBe(900);
  });
});
