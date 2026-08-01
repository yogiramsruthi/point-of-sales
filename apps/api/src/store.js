const store = {
  users: [
    { id: 1, username: 'admin', password: 'admin123', role: 'Admin' },
    { id: 2, username: 'cashier', password: 'cashier123', role: 'Cashier' }
  ],
  products: [],
  customers: [],
  heldBills: [],
  sales: [],
  purchases: [],
  cashSessions: [],
  auditLogs: []
};

module.exports = store;
