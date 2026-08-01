import { useMemo, useState } from 'react'

const catalog = [
  { id: 1, name: 'Men Round Neck T-Shirt', barcode: '8901234567001', size: 'M', color: 'Black', price: 699, taxRate: 5 },
  { id: 2, name: 'Formal Slim Shirt', barcode: '8901234567003', size: '40', color: 'Blue', price: 1299, taxRate: 12 },
  { id: 3, name: 'Stretch Trousers', barcode: '8901234567004', size: '32', color: 'Olive', price: 1599, taxRate: 12 }
]

const DB_NAME = 'pos-offline-db'
const STORE_NAME = 'held-bills'

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE_NAME, { keyPath: 'id' })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function saveHeldBillOffline(payload) {
  const db = await openDb()
  const tx = db.transaction(STORE_NAME, 'readwrite')
  tx.objectStore(STORE_NAME).put({ id: Date.now(), ...payload })
}

function App() {
  const [query, setQuery] = useState('')
  const [cart, setCart] = useState([])
  const [customerDiscount, setCustomerDiscount] = useState(0)
  const [billDiscount, setBillDiscount] = useState(0)
  const [message, setMessage] = useState('Ready for scan')

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return catalog
    return catalog.filter((item) => item.name.toLowerCase().includes(q) || item.barcode.includes(q))
  }, [query])

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id)
      if (existing) {
        return prev.map((item) => (item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item))
      }
      return [...prev, { ...product, quantity: 1 }]
    })
    setMessage(`Added ${product.name}`)
  }

  const totals = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + item.quantity * item.price, 0)
    const tax = cart.reduce((sum, item) => sum + (item.quantity * item.price * item.taxRate) / 100, 0)
    const customerOff = ((subtotal + tax) * Number(customerDiscount || 0)) / 100
    const billOff = ((subtotal + tax - customerOff) * Number(billDiscount || 0)) / 100
    const grandTotal = Math.max(0, subtotal + tax - customerOff - billOff)
    return { subtotal, tax, customerOff, billOff, grandTotal }
  }, [cart, customerDiscount, billDiscount])

  const holdBill = async () => {
    await saveHeldBillOffline({ cart, totals, heldAt: new Date().toISOString() })
    setMessage('Bill held offline in IndexedDB')
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 p-3 md:p-6">
      <header className="mb-4 rounded-xl bg-white p-4 shadow-sm">
        <h1 className="text-2xl md:text-3xl font-bold">Garment POS</h1>
        <p className="text-sm text-slate-600">{message}</p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-xl bg-white p-4 shadow-sm">
          <h2 className="mb-2 text-lg font-semibold">Scan/Search Products</h2>
          <input
            className="mb-3 w-full rounded border border-slate-300 p-2"
            placeholder="Search by name or barcode"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="space-y-2">
            {filteredProducts.map((product) => (
              <button
                key={product.id}
                type="button"
                className="w-full rounded border border-slate-200 p-3 text-left hover:bg-slate-50"
                onClick={() => addToCart(product)}
              >
                <div className="font-medium">{product.name}</div>
                <div className="text-sm text-slate-600">
                  {product.barcode} · {product.size} · {product.color} · ₹{product.price}
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-xl bg-white p-4 shadow-sm">
          <h2 className="mb-2 text-lg font-semibold">Billing</h2>
          <div className="space-y-2 text-sm">
            {cart.map((item) => (
              <div key={item.id} className="flex justify-between rounded border border-slate-200 p-2">
                <span>{item.name} x {item.quantity}</span>
                <span>₹{item.quantity * item.price}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
            <label className="col-span-1">Customer Discount %</label>
            <input className="rounded border border-slate-300 p-1" value={customerDiscount} onChange={(e) => setCustomerDiscount(e.target.value)} />
            <label className="col-span-1">Bill Discount %</label>
            <input className="rounded border border-slate-300 p-1" value={billDiscount} onChange={(e) => setBillDiscount(e.target.value)} />
          </div>

          <div className="mt-4 space-y-1 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>₹{totals.subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>Tax</span><span>₹{totals.tax.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>Customer Discount</span><span>-₹{totals.customerOff.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>Bill Discount</span><span>-₹{totals.billOff.toFixed(2)}</span></div>
            <div className="flex justify-between border-t border-slate-200 pt-2 font-semibold"><span>Grand Total</span><span>₹{totals.grandTotal.toFixed(2)}</span></div>
          </div>

          <button type="button" className="mt-4 w-full rounded bg-indigo-600 p-2 font-medium text-white hover:bg-indigo-700" onClick={holdBill}>
            Hold Bill Offline
          </button>
        </section>
      </div>
    </div>
  )
}

export default App
