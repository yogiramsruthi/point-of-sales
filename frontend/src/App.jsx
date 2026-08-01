import { useEffect, useMemo, useState } from 'react'
import { get, set } from 'idb-keyval'
import { sampleCustomers, sampleProducts } from './sampleData'

const CART_KEY = 'pos-cart-v1'
const DRAFT_BILLS_KEY = 'pos-draft-bills-v1'

const getRoute = () => {
  const hash = window.location.hash.replace(/^#/, '')
  return hash || '/'
}

function App() {
  const [route, setRoute] = useState(getRoute)
  const [cart, setCart] = useState([])
  const [draftBills, setDraftBills] = useState([])

  useEffect(() => {
    const onHashChange = () => setRoute(getRoute())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  useEffect(() => {
    const load = async () => {
      const [storedCart, storedDrafts] = await Promise.all([get(CART_KEY), get(DRAFT_BILLS_KEY)])
      if (Array.isArray(storedCart)) setCart(storedCart)
      if (Array.isArray(storedDrafts)) setDraftBills(storedDrafts)
    }
    load()
  }, [])

  useEffect(() => {
    set(CART_KEY, cart)
  }, [cart])

  useEffect(() => {
    set(DRAFT_BILLS_KEY, draftBills)
  }, [draftBills])

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id)
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item,
        )
      }
      return [...prev, { ...product, qty: 1 }]
    })
  }

  const setQty = (id, qty) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: Number(qty) || 0 } : item))
        .filter((item) => item.qty > 0),
    )
  }

  const clearCart = () => setCart([])

  const holdCurrentBill = () => {
    if (!cart.length) return
    const bill = {
      id: `HOLD-${Date.now()}`,
      createdAt: new Date().toISOString(),
      items: cart,
    }
    setDraftBills((prev) => [bill, ...prev])
    setCart([])
  }

  const resumeBill = (billId) => {
    const bill = draftBills.find((entry) => entry.id === billId)
    if (!bill) return
    setCart(bill.items)
    setDraftBills((prev) => prev.filter((entry) => entry.id !== billId))
  }

  const navItems = [
    ['/', 'Dashboard'],
    ['/billing', 'Billing'],
    ['/inventory', 'Inventory'],
    ['/customers', 'Customers'],
    ['/cash', 'Cash'],
    ['/auth', 'Auth'],
  ]

  const page = {
    '/': <Dashboard />,
    '/billing': <Billing addToCart={addToCart} />,
    '/inventory': <Inventory />,
    '/customers': <Customers />,
    '/cash': <CashManagement />,
    '/auth': <AuthScaffold />,
  }[route] ?? <Dashboard />

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="sticky top-0 z-20 border-b bg-white">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <a href="#/" className="text-lg font-semibold">Garments POS</a>
          <nav className="flex flex-wrap items-center gap-2 text-sm">
            {navItems.map(([path, label]) => {
              const isActive = route === path
              return (
                <a
                  key={path}
                  href={path === '/' ? '#/' : `#${path}`}
                  className={`rounded-full px-3 py-1.5 ${isActive ? 'bg-slate-900 text-white' : 'bg-slate-200'}`}
                >
                  {label}
                </a>
              )
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-7xl gap-4 p-4 lg:grid-cols-[1fr_340px]">
        <section className="rounded-xl border bg-white p-4">{page}</section>

        <aside className="rounded-xl border bg-white p-4">
          <CartPanel
            cart={cart}
            setQty={setQty}
            clearCart={clearCart}
            holdCurrentBill={holdCurrentBill}
            draftBills={draftBills}
            resumeBill={resumeBill}
          />
        </aside>
      </main>
    </div>
  )
}

function Dashboard() {
  const kpis = useMemo(
    () => [
      ['Today Sales', '₹12,450'],
      ['Bills in Queue', '4'],
      ['Low Stock SKUs', '3'],
      ['Pending Draft Bills', '2'],
    ],
    [],
  )

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">POS Dashboard</h1>
      <p className="text-sm text-slate-600">Responsive shell for billing, inventory, customers, and cash operations.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {kpis.map(([label, value]) => (
          <article key={label} className="rounded-lg border bg-slate-50 p-3">
            <p className="text-sm text-slate-600">{label}</p>
            <p className="text-lg font-semibold">{value}</p>
          </article>
        ))}
      </div>
    </div>
  )
}

function Billing({ addToCart }) {
  const [scanValue, setScanValue] = useState('')

  const onScanSubmit = (event) => {
    event.preventDefault()
    const code = scanValue.trim()
    if (!code) return
    const found = sampleProducts.find((product) => product.barcode === code)
    if (found) addToCart(found)
    setScanValue('')
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Billing & Invoicing</h1>
      <form onSubmit={onScanSubmit} className="flex gap-2">
        <input
          value={scanValue}
          onChange={(event) => setScanValue(event.target.value)}
          placeholder="Scan barcode or type code"
          className="w-full rounded-md border px-3 py-2"
        />
        <button type="submit" className="rounded-md bg-slate-900 px-3 py-2 text-white">Add</button>
      </form>
      <div className="grid gap-3 sm:grid-cols-2">
        {sampleProducts.map((product) => (
          <article key={product.id} className="rounded-lg border p-3">
            <p className="font-medium">{product.name}</p>
            <p className="text-xs text-slate-600">{product.size} • {product.color} • {product.barcode}</p>
            <p className="mt-1 font-semibold">₹{product.price}</p>
            <button
              type="button"
              onClick={() => addToCart(product)}
              className="mt-2 rounded-md bg-slate-900 px-3 py-1.5 text-sm text-white"
            >
              Add to cart
            </button>
          </article>
        ))}
      </div>
    </div>
  )
}

function Inventory() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Inventory</h1>
      <p className="text-sm text-slate-600">Starter inventory table with variant-level stock and barcode label values.</p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead>
            <tr className="border-b text-slate-600">
              <th className="p-2">SKU</th>
              <th className="p-2">Product</th>
              <th className="p-2">Variant</th>
              <th className="p-2">Stock</th>
              <th className="p-2">Barcode</th>
            </tr>
          </thead>
          <tbody>
            {sampleProducts.map((item) => (
              <tr key={item.id} className="border-b">
                <td className="p-2">{item.sku}</td>
                <td className="p-2">{item.name}</td>
                <td className="p-2">{item.size}/{item.color}</td>
                <td className="p-2">{item.stock}</td>
                <td className="p-2 font-mono text-xs">{item.barcode}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Customers() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Customers</h1>
      <p className="text-sm text-slate-600">Customer directory with membership tier and discount scaffolding.</p>
      <ul className="space-y-2">
        {sampleCustomers.map((customer) => (
          <li key={customer.id} className="rounded-lg border p-3 text-sm">
            <p className="font-medium">{customer.name}</p>
            <p className="text-slate-600">{customer.phone} • {customer.tier} • default discount {customer.defaultDiscount}%</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

function CashManagement() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Cash Management</h1>
      <div className="grid gap-3 sm:grid-cols-2">
        <article className="rounded-lg border p-3">
          <p className="text-sm text-slate-600">Register status</p>
          <p className="font-semibold">Open • Started ₹5,000</p>
        </article>
        <article className="rounded-lg border p-3">
          <p className="text-sm text-slate-600">Expected closing</p>
          <p className="font-semibold">₹17,420</p>
        </article>
      </div>
    </div>
  )
}

function AuthScaffold() {
  const roles = ['Admin', 'Manager', 'Cashier', 'Staff']

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Role-based Auth Scaffold</h1>
      <p className="text-sm text-slate-600">Use these role stubs while wiring real authentication providers.</p>
      <div className="flex flex-wrap gap-2">
        {roles.map((role) => (
          <span key={role} className="rounded-full bg-slate-200 px-3 py-1 text-sm">{role}</span>
        ))}
      </div>
    </div>
  )
}

function CartPanel({ cart, setQty, clearCart, holdCurrentBill, draftBills, resumeBill }) {
  const subtotal = cart.reduce((sum, item) => sum + item.qty * item.price, 0)
  const tax = subtotal * 0.12
  const total = subtotal + tax

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Draft Bill</h2>
      <ul className="space-y-2">
        {cart.map((item) => (
          <li key={item.id} className="rounded border p-2 text-sm">
            <p className="font-medium">{item.name}</p>
            <div className="mt-1 flex items-center justify-between gap-2">
              <input
                type="number"
                min="1"
                value={item.qty}
                onChange={(event) => setQty(item.id, event.target.value)}
                className="w-16 rounded border px-2 py-1"
              />
              <span>₹{item.price * item.qty}</span>
            </div>
          </li>
        ))}
      </ul>
      {!cart.length && <p className="text-sm text-slate-500">No items yet. Add products from Billing.</p>}
      <div className="rounded-lg bg-slate-100 p-3 text-sm">
        <p>Subtotal: ₹{subtotal.toFixed(2)}</p>
        <p>Tax (12%): ₹{tax.toFixed(2)}</p>
        <p className="font-semibold">Total: ₹{total.toFixed(2)}</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={holdCurrentBill} className="rounded-md bg-amber-500 px-3 py-2 text-sm font-medium text-white">Hold</button>
        <button type="button" onClick={clearCart} className="rounded-md bg-slate-300 px-3 py-2 text-sm">Clear</button>
      </div>
      <div>
        <p className="mb-2 text-sm font-medium">Held bills</p>
        <ul className="space-y-2">
          {draftBills.map((bill) => (
            <li key={bill.id} className="flex items-center justify-between rounded border p-2 text-xs">
              <span>{bill.id}</span>
              <button type="button" onClick={() => resumeBill(bill.id)} className="rounded bg-slate-900 px-2 py-1 text-white">Resume</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default App
