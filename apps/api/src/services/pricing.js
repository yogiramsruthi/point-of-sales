function round2(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function calculateSaleTotals({ items, billDiscount = 0, customerDiscount = 0 }) {
  const normalizedItems = items.map((item) => {
    const qty = Number(item.quantity || 0);
    const unitPrice = Number(item.sellingPrice || 0);
    const itemDiscount = Number(item.discount || 0);
    const taxRate = Number(item.taxRate || 0);

    const lineSubtotal = qty * unitPrice;
    const discountAmount = lineSubtotal * (itemDiscount / 100);
    const taxableAmount = Math.max(0, lineSubtotal - discountAmount);
    const taxAmount = taxableAmount * (taxRate / 100);
    const lineTotal = taxableAmount + taxAmount;

    return {
      ...item,
      quantity: qty,
      sellingPrice: unitPrice,
      itemDiscount,
      taxRate,
      lineSubtotal: round2(lineSubtotal),
      discountAmount: round2(discountAmount),
      taxableAmount: round2(taxableAmount),
      taxAmount: round2(taxAmount),
      lineTotal: round2(lineTotal)
    };
  });

  const subtotal = normalizedItems.reduce((sum, item) => sum + item.lineSubtotal, 0);
  const itemDiscountTotal = normalizedItems.reduce((sum, item) => sum + item.discountAmount, 0);
  const taxTotal = normalizedItems.reduce((sum, item) => sum + item.taxAmount, 0);

  const preBillTotal = subtotal - itemDiscountTotal + taxTotal;
  const customerDiscountAmount = preBillTotal * (Number(customerDiscount) / 100);
  const billDiscountAmount = (preBillTotal - customerDiscountAmount) * (Number(billDiscount) / 100);

  const grandTotal = Math.max(0, preBillTotal - customerDiscountAmount - billDiscountAmount);

  return {
    items: normalizedItems,
    subtotal: round2(subtotal),
    itemDiscountTotal: round2(itemDiscountTotal),
    taxTotal: round2(taxTotal),
    customerDiscountAmount: round2(customerDiscountAmount),
    billDiscountAmount: round2(billDiscountAmount),
    grandTotal: round2(grandTotal)
  };
}

module.exports = { calculateSaleTotals };
