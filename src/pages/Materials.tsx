
import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  LayoutDashboard,
  Building2,
  Users,
  ClipboardCheck,
  Package,
  FileBarChart,
  Settings,
  LogOut,
  Search,
  Bell,
  Plus,
  Pencil,
  Trash2,
  X,
  Boxes,
  AlertTriangle,
  TrendingUp,
  ArrowDownToLine,
  ArrowUpFromLine,
  HardHat,
  Hammer,
  History,
} from 'lucide-react'

import apiRequest from '../services/api'

type Category = 'Material' | 'Equipment'

type Site = {
  id: string
  name: string
}

type Item = {
  id: string
  name: string
  category: Category
  site: string
  siteId: string
  quantity: number
  unit: string
  minimum: number
  unitCost: number
}

type InventoryForm = {
  name: string
  category: Category
  siteId: string
  quantity: string
  unit: string
  minimum: string
}

type StockMovement = {
  id: string
  type: 'STOCK_IN' | 'STOCK_OUT'
  quantity: number
  note: string | null
  createdAt: string
}

const emptyForm: InventoryForm = {
  name: '',
  category: 'Material',
  siteId: '',
  quantity: '',
  unit: '',
  minimum: '',
}

function Materials() {
  const [items, setItems] = useState<Item[]>([])
  const [sites, setSites] = useState<Site[]>([])

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [siteFilter, setSiteFilter] = useState('All')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Item | null>(null)
  const [form, setForm] = useState<InventoryForm>(emptyForm)

  const [stockItem, setStockItem] = useState<Item | null>(null)
  const [stockType, setStockType] = useState<'in' | 'out'>('in')
  const [stockAmount, setStockAmount] = useState('')

  // Stock Movement History states
  const [historyItem, setHistoryItem] = useState<Item | null>(null)
  const [movements, setMovements] = useState<StockMovement[]>([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [historyError, setHistoryError] = useState('')

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [canManage, setCanManage] = useState(false)

  // Check logged-in user role
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('user')
      const user = storedUser ? JSON.parse(storedUser) : null

      setCanManage(
        user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN'
      )
    } catch {
      setCanManage(false)
    }
  }, [])

  // Load sites and inventory from backend
  const loadData = async () => {
    try {
      setError('')

      const [inventoryResponse, sitesResponse] = await Promise.all([
        apiRequest('/inventory'),
        apiRequest('/sites'),
      ])

      const backendSites = sitesResponse.sites || []
      const backendItems = inventoryResponse.items || []

      setSites(
        backendSites.map((site: any) => ({
          id: site.id,
          name: site.name,
        }))
      )

      setItems(
        backendItems.map((item: any): Item => ({
          id: item.id,
          name: item.name,
          category: item.type === 'EQUIPMENT' ? 'Equipment' : 'Material',
          site: item.site?.name || 'Unknown Site',
          siteId: item.siteId,
          quantity: Number(item.quantity),
          unit: item.unit,
          minimum: Number(item.minStock),
          unitCost: Number(item.unitCost || 0),
        }))
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load inventory data.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // Filter inventory
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.site.toLowerCase().includes(search.toLowerCase())

      const matchesCategory =
        categoryFilter === 'All' || item.category === categoryFilter

      const matchesSite =
        siteFilter === 'All' || item.siteId === siteFilter

      return matchesSearch && matchesCategory && matchesSite
    })
  }, [items, search, categoryFilter, siteFilter])

  // Summary calculations
  const lowStock = items.filter(
    (item) => item.quantity <= item.minimum
  ).length

  const totalQuantity = items.reduce(
    (total, item) => total + item.quantity,
    0
  )

  const materialCount = items.filter(
    (item) => item.category === 'Material'
  ).length

  const equipmentCount = items.filter(
    (item) => item.category === 'Equipment'
  ).length

  // Open Add modal
  const openAddModal = () => {
    setEditingItem(null)

    setForm({
      ...emptyForm,
      siteId: sites[0]?.id || '',
    })

    setError('')
    setModalOpen(true)
  }

  // Open Edit modal
  const openEditModal = (item: Item) => {
    setEditingItem(item)

    setForm({
      name: item.name,
      category: item.category,
      siteId: item.siteId,
      quantity: String(item.quantity),
      unit: item.unit,
      minimum: String(item.minimum),
    })

    setError('')
    setModalOpen(true)
  }

  // Add / Edit inventory item
  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const quantity = Number(form.quantity)
    const minimum = Number(form.minimum)

    if (
      !form.name.trim() ||
      !form.unit.trim() ||
      !form.siteId
    ) {
      setError('Please fill in all required fields.')
      return
    }

    if (
      form.quantity.trim() === '' ||
      form.minimum.trim() === '' ||
      !Number.isFinite(quantity) ||
      !Number.isFinite(minimum) ||
      quantity < 0 ||
      minimum < 0
    ) {
      setError('Please enter valid stock quantities.')
      return
    }

    setSaving(true)
    setError('')

    try {
      const payload = {
        name: form.name.trim(),
        category: form.category,
        type: form.category === 'Material' ? 'MATERIAL' : 'EQUIPMENT',
        unit: form.unit.trim(),
        minStock: minimum,
        unitCost: editingItem?.unitCost ?? 0,
        siteId: form.siteId,
      }

      if (editingItem) {
        await apiRequest(`/inventory/${editingItem.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        })

        const difference = quantity - editingItem.quantity

        if (difference !== 0) {
          await apiRequest(`/inventory/${editingItem.id}/stock`, {
            method: 'POST',
            body: JSON.stringify({
              type: difference > 0 ? 'STOCK_IN' : 'STOCK_OUT',
              quantity: Math.abs(difference),
              note: 'Quantity adjusted while editing inventory item',
            }),
          })
        }
      } else {
        await apiRequest('/inventory', {
          method: 'POST',
          body: JSON.stringify({
            ...payload,
            quantity,
          }),
        })
      }

      setModalOpen(false)
      setEditingItem(null)
      setForm(emptyForm)

      await loadData()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to save inventory item.'
      )
    } finally {
      setSaving(false)
    }
  }

  // Delete inventory item
  const deleteItem = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this item?')) {
      return
    }

    try {
      await apiRequest(`/inventory/${id}`, {
        method: 'DELETE',
      })

      await loadData()
    } catch (err) {
      window.alert(
        err instanceof Error
          ? err.message
          : 'Failed to delete inventory item.'
      )
    }
  }

  // Open Stock In / Out modal
  const openStockModal = (item: Item, type: 'in' | 'out') => {
    setStockItem(item)
    setStockType(type)
    setStockAmount('')
    setError('')
  }

  // Save Stock In / Out
  const updateStock = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const amount = Number(stockAmount)

    if (
      !stockAmount.trim() ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      setError('Please enter a valid quantity greater than zero.')
      return
    }

    if (!stockItem) return

    if (stockType === 'out' && amount > stockItem.quantity) {
      setError('Not enough stock available.')
      return
    }

    setSaving(true)
    setError('')

    try {
      await apiRequest(`/inventory/${stockItem.id}/stock`, {
        method: 'POST',
        body: JSON.stringify({
          type: stockType === 'in' ? 'STOCK_IN' : 'STOCK_OUT',
          quantity: amount,
          note: stockType === 'in' ? 'Stock received' : 'Stock issued',
        }),
      })

      setStockItem(null)
      setStockAmount('')

      await loadData()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to update stock.'
      )
    } finally {
      setSaving(false)
    }
  }

  // Load Stock Movement History
  const openHistory = async (item: Item) => {
    setHistoryItem(item)
    setMovements([])
    setHistoryError('')
    setHistoryLoading(true)

    try {
      const response = await apiRequest(
        `/inventory/${item.id}/movements`
      )

      setMovements(response.movements || [])
    } catch (err) {
      setHistoryError(
        err instanceof Error
          ? err.message
          : 'Failed to load stock history.'
      )
    } finally {
      setHistoryLoading(false)
    }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100 text-slate-800">

      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-slate-950 text-white md:flex">
        <div className="border-b border-white/10 px-6 py-7">
          <h1 className="text-3xl font-extrabold">
            Build<span className="text-orange-500">Pulse</span>
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Construction Management
          </p>
        </div>

 <nav className="flex-1 space-y-2 px-4 py-6">
  <SidebarLink
    icon={<LayoutDashboard size={19} />}
    label="Dashboard"
    href="/dashboard"
  />

  <SidebarLink
    icon={<Building2 size={19} />}
    label="Construction Sites"
    href="/sites"
  />

  <SidebarLink
    icon={<Users size={19} />}
    label="Supervisors"
    href="/supervisors"
  />

  <SidebarLink
    icon={<ClipboardCheck size={19} />}
    label="Attendance"
    href="/attendance"
  />

  <SidebarLink
    icon={<Package size={19} />}
    label="Materials & Equipment"
    href="/materials"
    active
  />

  <SidebarLink
    icon={<FileBarChart size={19} />}
    label="Reports"
    href="/reports"
  />

  <SidebarLink
    icon={<Settings size={19} />}
    label="Settings"
    href="/settings"
  />
</nav>

        <div className="border-t border-white/10 p-4">
          <a href="/login" className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-300 hover:bg-white/10 hover:text-white">
            <LogOut size={19} /> Logout
          </a>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">

        {/* Top Navbar */}
        <header className="flex h-20 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Materials & Equipment
            </h2>
            <p className="text-xs text-slate-500">
              Manage construction resources and stock
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative rounded-full p-2 text-slate-500 hover:bg-slate-100">
              <Bell size={21} />
              {lowStock > 0 && (
                <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />
              )}
            </button>

            <div className="flex items-center gap-3 border-l border-slate-200 pl-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-900 font-bold text-white">
                A
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-bold">Admin User</p>
                <p className="text-xs text-slate-500">Administrator</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <section className="flex-1 overflow-y-auto p-5 md:p-8">

          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-2xl font-bold text-slate-900">
                Inventory Overview
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Track materials, equipment and available stock.
              </p>
            </div>

            {canManage && (
              <button
                onClick={openAddModal}
                className="flex items-center justify-center gap-2 rounded-lg bg-green-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-800"
              >
                <Plus size={18} /> Add New Item
              </button>
            )}
          </div>

          {error && !modalOpen && !stockItem && (
            <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {error}
              <button
                onClick={loadData}
                className="ml-3 font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          {/* Summary Cards */}
          <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Total Items" value={items.length} subtitle="Registered inventory items" icon={<Boxes size={23} />} color="bg-blue-50 text-blue-700" />
            <StatCard title="Total Stock" value={totalQuantity.toLocaleString()} subtitle="Combined available quantity" icon={<TrendingUp size={23} />} color="bg-green-50 text-green-700" />
            <StatCard title="Materials" value={materialCount} subtitle="Construction materials" icon={<Hammer size={23} />} color="bg-orange-50 text-orange-700" />
            <StatCard title="Low Stock Items" value={lowStock} subtitle="Items need restocking" icon={<AlertTriangle size={23} />} color="bg-red-50 text-red-700" />
          </div>

          {/* Category Overview */}
          <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div>
                <p className="text-sm font-medium text-slate-500">Materials</p>
                <h4 className="mt-2 text-2xl font-bold">{materialCount}</h4>
                <p className="mt-1 text-xs text-slate-400">Different material items</p>
              </div>
              <div className="rounded-xl bg-orange-50 p-4 text-orange-600">
                <Hammer size={28} />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div>
                <p className="text-sm font-medium text-slate-500">Equipment</p>
                <h4 className="mt-2 text-2xl font-bold">{equipmentCount}</h4>
                <p className="mt-1 text-xs text-slate-400">Different equipment items</p>
              </div>
              <div className="rounded-xl bg-blue-50 p-4 text-blue-600">
                <HardHat size={28} />
              </div>
            </div>
          </div>

          {/* Inventory Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

            <div className="border-b border-slate-200 p-5">
              <h3 className="text-lg font-bold text-slate-900">
                Inventory List
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                View and manage all materials and equipment.
              </p>

              <div className="mt-5 flex flex-col gap-3 lg:flex-row">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search item or construction site..."
                    className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
                  />
                </div>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-700"
                >
                  <option value="All">All Categories</option>
                  <option value="Material">Materials</option>
                  <option value="Equipment">Equipment</option>
                </select>

                <select
                  value={siteFilter}
                  onChange={(e) => setSiteFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-700"
                >
                  <option value="All">All Sites</option>
                  {sites.map((site) => (
                    <option key={site.id} value={site.id}>
                      {site.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Item Name</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Construction Site</th>
                    <th className="px-5 py-4">Available Stock</th>
                    <th className="px-5 py-4">Minimum Stock</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="px-5 py-12 text-center text-slate-500">
                        Loading inventory...
                      </td>
                    </tr>
                  ) : (
                    <>
                      {filteredItems.map((item) => (
                        <tr key={item.id} className="transition hover:bg-slate-50">
                          <td className="px-5 py-4 font-semibold text-slate-800">
                            {item.name}
                          </td>

                          <td className="px-5 py-4">
                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              item.category === 'Material'
                                ? 'bg-orange-50 text-orange-700'
                                : 'bg-blue-50 text-blue-700'
                            }`}>
                              {item.category}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            {item.site}
                          </td>

                          <td className="px-5 py-4 font-semibold">
                            {item.quantity} {item.unit}
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            {item.minimum} {item.unit}
                          </td>

                          <td className="px-5 py-4">
                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              item.quantity <= item.minimum
                                ? 'bg-red-50 text-red-700'
                                : 'bg-green-50 text-green-700'
                            }`}>
                              {item.quantity <= item.minimum ? 'Low Stock' : 'Available'}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">

                              {/* Stock History */}
                              <button
                                title="Stock History"
                                onClick={() => openHistory(item)}
                                className="rounded-lg bg-purple-50 p-2 text-purple-700 hover:bg-purple-100"
                              >
                                <History size={17} />
                              </button>

                              {/* Stock In */}
                              <button
                                title="Stock In"
                                onClick={() => openStockModal(item, 'in')}
                                className="rounded-lg bg-green-50 p-2 text-green-700 hover:bg-green-100"
                              >
                                <ArrowDownToLine size={17} />
                              </button>

                              {/* Stock Out */}
                              <button
                                title="Stock Out"
                                onClick={() => openStockModal(item, 'out')}
                                className="rounded-lg bg-orange-50 p-2 text-orange-700 hover:bg-orange-100"
                              >
                                <ArrowUpFromLine size={17} />
                              </button>

                              {canManage && (
                                <>
                                  <button
                                    title="Edit"
                                    onClick={() => openEditModal(item)}
                                    className="rounded-lg bg-blue-50 p-2 text-blue-700 hover:bg-blue-100"
                                  >
                                    <Pencil size={17} />
                                  </button>

                                  <button
                                    title="Delete"
                                    onClick={() => deleteItem(item.id)}
                                    className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                                  >
                                    <Trash2 size={17} />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}

                      {filteredItems.length === 0 && (
                        <tr>
                          <td colSpan={7} className="px-5 py-12 text-center text-slate-500">
                            No inventory items found.
                          </td>
                        </tr>
                      )}
                    </>
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t border-slate-100 px-5 py-4 text-sm text-slate-500">
              Showing {filteredItems.length} of {items.length} items
            </div>
          </div>
        </section>
      </main>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b p-5">
              <div>
                <h3 className="text-xl font-bold">
                  {editingItem ? 'Edit Inventory Item' : 'Add New Item'}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the inventory details below.
                </p>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 p-6">
              <FormField label="Item Name">
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Enter item name"
                  className="form-input"
                />
              </FormField>

              <FormField label="Category">
                <select
                  value={form.category}
                  onChange={(e) => setForm({
                    ...form,
                    category: e.target.value as Category,
                  })}
                  className="form-input"
                >
                  <option value="Material">Material</option>
                  <option value="Equipment">Equipment</option>
                </select>
              </FormField>

              <FormField label="Construction Site">
                <select
                  required
                  value={form.siteId}
                  onChange={(e) => setForm({ ...form, siteId: e.target.value })}
                  className="form-input"
                >
                  <option value="">Select Construction Site</option>
                  {sites.map((site) => (
                    <option key={site.id} value={site.id}>
                      {site.name}
                    </option>
                  ))}
                </select>
              </FormField>

              <div className="grid grid-cols-2 gap-4">
                <FormField label="Quantity">
                  <input
                    required
                    type="number"
                    min="0"
                    step="any"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    placeholder="0"
                    className="form-input"
                  />
                </FormField>

                <FormField label="Unit">
                  <input
                    required
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    placeholder="Bags, Units..."
                    className="form-input"
                  />
                </FormField>
              </div>

              <FormField label="Minimum Stock Level">
                <input
                  required
                  type="number"
                  min="0"
                  step="any"
                  value={form.minimum}
                  onChange={(e) => setForm({ ...form, minimum: e.target.value })}
                  placeholder="Enter minimum stock"
                  className="form-input"
                />
              </FormField>

              {error && (
                <p className="text-sm font-medium text-red-600">{error}</p>
              )}

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-green-900 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingItem ? 'Save Changes' : 'Add Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stock In / Out Modal */}
      {stockItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b p-5">
              <div>
                <h3 className="text-xl font-bold">
                  {stockType === 'in' ? 'Stock In' : 'Stock Out'}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {stockItem.name} · Current: {stockItem.quantity} {stockItem.unit}
                </p>
              </div>

              <button
                onClick={() => setStockItem(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={updateStock} className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Quantity ({stockItem.unit})
                </label>

                <input
                  required
                  type="number"
                  min="0.01"
                  step="any"
                  value={stockAmount}
                  onChange={(e) => setStockAmount(e.target.value)}
                  placeholder="Enter quantity"
                  className="form-input"
                />
              </div>

              {error && (
                <p className="text-sm font-medium text-red-600">{error}</p>
              )}

              <button
                type="submit"
                disabled={saving}
                className={`w-full rounded-lg py-3 font-semibold text-white disabled:opacity-60 ${
                  stockType === 'in'
                    ? 'bg-green-900 hover:bg-green-800'
                    : 'bg-orange-600 hover:bg-orange-700'
                }`}
              >
                {saving
                  ? 'Saving...'
                  : `Confirm Stock ${stockType === 'in' ? 'In' : 'Out'}`}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Stock Movement History Modal */}
      {historyItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[85vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">

            {/* Header */}
            <div className="flex items-center justify-between border-b p-5">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Stock Movement History
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {historyItem.name} · {historyItem.site}
                </p>
              </div>

              <button
                onClick={() => setHistoryItem(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            {/* History Content */}
            <div className="max-h-[65vh] overflow-y-auto p-5">

              {historyLoading ? (
                <div className="py-12 text-center text-slate-500">
                  Loading stock history...
                </div>
              ) : historyError ? (
                <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                  {historyError}
                </div>
              ) : movements.length === 0 ? (
                <div className="py-12 text-center">
                  <History
                    size={40}
                    className="mx-auto mb-3 text-slate-300"
                  />

                  <p className="font-semibold text-slate-700">
                    No Stock History Found
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    Stock movements will appear here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] text-left text-sm">

                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-4 py-4">Date</th>
                        <th className="px-4 py-4">Movement Type</th>
                        <th className="px-4 py-4">Quantity</th>
                        <th className="px-4 py-4">Note</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {movements.map((movement) => (
                        <tr key={movement.id} className="hover:bg-slate-50">

                          <td className="px-4 py-4 text-slate-600">
                            {new Date(movement.createdAt).toLocaleString()}
                          </td>

                          <td className="px-4 py-4">
                            {movement.type === 'STOCK_IN' ? (
                              <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                                <ArrowDownToLine size={14} />
                                Stock In
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
                                <ArrowUpFromLine size={14} />
                                Stock Out
                              </span>
                            )}
                          </td>

                          <td className={`px-4 py-4 font-bold ${
                            movement.type === 'STOCK_IN'
                              ? 'text-green-700'
                              : 'text-orange-700'
                          }`}>
                            {movement.type === 'STOCK_IN' ? '+' : '-'}
                            {movement.quantity} {historyItem.unit}
                          </td>

                          <td className="px-4 py-4 text-slate-600">
                            {movement.note || '-'}
                          </td>

                        </tr>
                      ))}
                    </tbody>

                  </table>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t bg-slate-50 p-5">
              <p className="text-sm text-slate-500">
                Total Records: {movements.length}
              </p>

              <button
                onClick={() => setHistoryItem(null)}
                className="rounded-lg bg-slate-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      <style>{`
        .form-input {
          width: 100%;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          padding: 11px 13px;
          font-size: 14px;
          outline: none;
          background: white;
        }
        .form-input:focus {
          border-color: #166534;
          box-shadow: 0 0 0 2px #dcfce7;
        }
      `}</style>
    </div>
  )
}

function SidebarLink({
  icon,
  label,
  href,
  active = false,
}: {
  icon: React.ReactNode
  label: string
  href: string
  active?: boolean
}) {
  return (
    <a
      href={href}
      className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
        active
          ? 'bg-green-900 text-white'
          : 'text-slate-300 hover:bg-white/10 hover:text-white'
      }`}
    >
      {icon}
      {label}
    </a>
  )
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
  color,
}: {
  title: string
  value: string | number
  subtitle: string
  icon: React.ReactNode
  color: string
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-2 text-3xl font-bold text-slate-900">{value}</h3>
        </div>
        <div className={`rounded-xl p-3 ${color}`}>{icon}</div>
      </div>
      <p className="mt-3 text-xs text-slate-400">{subtitle}</p>
    </div>
  )
}

function FormField({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>
      {children}
    </div>
  )
}

export default Materials
