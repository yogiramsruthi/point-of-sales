const { calculateSaleTotals } = require('../src/services/pricing');

describe('calculateSaleTotals', () => {
  it('calculates item, customer and bill discounts with tax', () => {
    const result = calculateSaleTotals({
      items: [
        { quantity: 2, sellingPrice: 500, discount: 10, taxRate: 5 },
        { quantity: 1, sellingPrice: 1000, discount: 0, taxRate: 12 }
      ],
      customerDiscount: 5,
      billDiscount: 5
    });

    expect(result.subtotal).toBe(2000);
    expect(result.itemDiscountTotal).toBe(100);
    expect(result.taxTotal).toBe(165);
    expect(result.customerDiscountAmount).toBe(103.25);
    expect(result.billDiscountAmount).toBe(98.09);
    expect(result.grandTotal).toBe(1863.66);
  });
});
