
import { useEffect, useState } from 'react'
import {
  LayoutDashboard,
  Building2,
  Users,
  ClipboardCheck,
  Package,
  FileText,
  Settings,
  Bell,
  Search,
  Plus,
  MapPin,
  CalendarDays,
  Pencil,
  Trash2,
  X,
  Menu,
} from 'lucide-react'
import apiRequest from '../services/api'

type SiteStatus = 'Active' | 'Completed' | 'On Hold'

type Site = {
  id: string
  name: string
  location: string
  supervisor: string
  budget: string
  progress: number
  status: SiteStatus
  startDate: string
  endDate: string
}

type Supervisor = {
  id: string
  fullName: string
}

const emptyForm = {
  name: '',
  location: '',
  supervisor: '',
  budget: '',
  startDate: '',
  endDate: '',
  progress: '0',
  status: 'Active' as SiteStatus,
}

function Sites() {
  const [sites, setSites] = useState<Site[]>([])
  const [supervisors, setSupervisors] = useState<Supervisor[]>([])

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const [formData, setFormData] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    loadPageData()
  }, [])

  const formatDate = (date: string | null | undefined) => {
    if (!date) return ''
    return date.split('T')[0]
  }

  const formatStatus = (status: string): SiteStatus => {
    if (status === 'COMPLETED') return 'Completed'
    if (status === 'ON_HOLD') return 'On Hold'
    return 'Active'
  }

  const getBackendStatus = (status: SiteStatus) => {
    if (status === 'Completed') return 'COMPLETED'
    if (status === 'On Hold') return 'ON_HOLD'
    return 'ACTIVE'
  }

  const loadPageData = async () => {
    try {
      setLoading(true)
      setError('')

      const [siteData, supervisorData] = await Promise.all([
        apiRequest('/sites'),
        apiRequest('/supervisors'),
      ])

      const loadedSupervisors: Supervisor[] =
        supervisorData.supervisors || []

      setSupervisors(loadedSupervisors)

      const loadedSites: Site[] = (siteData.sites || []).map(
        (site: any) => ({
          id: site.id,
          name: site.name,
          location: site.location,
          supervisor:
            site.supervisor?.fullName || 'Not Assigned',
          budget: `Rs. ${Number(site.budget).toLocaleString()}`,
          progress: Number(site.progress),
          status: formatStatus(site.status),
          startDate: formatDate(site.startDate),
          endDate: formatDate(site.endDate),
        })
      )

      setSites(loadedSites)
    } catch (err) {
      console.error('Failed to load sites:', err)
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load construction sites.'
      )
    } finally {
      setLoading(false)
    }
  }

  const filteredSites = sites.filter((site) => {
    const searchValue = search.toLowerCase()

    const matchesSearch =
      site.name.toLowerCase().includes(searchValue) ||
      site.location.toLowerCase().includes(searchValue) ||
      site.supervisor.toLowerCase().includes(searchValue)

    const matchesStatus =
      filter === 'All' || site.status === filter

    return matchesSearch && matchesStatus
  })

  const openAddForm = () => {
    setEditingId(null)
    setFormData({ ...emptyForm })
    setError('')
    setShowForm(true)
  }

  const openEditForm = (site: Site) => {
    setEditingId(site.id)

    setFormData({
      name: site.name,
      location: site.location,
      supervisor: site.supervisor === 'Not Assigned'
        ? ''
        : site.supervisor,
      budget: site.budget.replace(/Rs\.\s?/g, '').replace(/,/g, ''),
      startDate: site.startDate,
      endDate: site.endDate,
      progress: String(site.progress),
      status: site.status,
    })

    setError('')
    setShowForm(true)
  }

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault()

    try {
      setSaving(true)
      setError('')

      const matchedSupervisor = supervisors.find(
        (supervisor) =>
          supervisor.fullName.trim().toLowerCase() ===
          formData.supervisor.trim().toLowerCase()
      )

      if (!matchedSupervisor) {
        throw new Error(
          'Supervisor not found. Enter an existing supervisor name.'
        )
      }

      const payload = {
        name: formData.name.trim(),
        location: formData.location.trim(),
        budget: Number(formData.budget),
        startDate: formData.startDate,
        endDate: formData.endDate || null,
        progress: Number(formData.progress),
        status: getBackendStatus(formData.status),
        supervisorId: matchedSupervisor.id,
      }

      if (editingId) {
        await apiRequest(`/sites/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        })
      } else {
        await apiRequest('/sites', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
      }

      setShowForm(false)
      setEditingId(null)
      setFormData({ ...emptyForm })

      await loadPageData()
    } catch (err) {
      console.error('Failed to save site:', err)
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to save construction site.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this construction site?'
    )

    if (!confirmed) return

    try {
      setError('')

      await apiRequest(`/sites/${id}`, {
        method: 'DELETE',
      })

      await loadPageData()
    } catch (err) {
      console.error('Failed to delete site:', err)
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to delete construction site.'
      )
    }
  }

  const activeCount = sites.filter(
    (site) => site.status === 'Active'
  ).length

  const completedCount = sites.filter(
    (site) => site.status === 'Completed'
  ).length

  const onHoldCount = sites.filter(
    (site) => site.status === 'On Hold'
  ).length

  const statusStyle = (status: SiteStatus) => {
    if (status === 'Active') {
      return 'bg-green-100 text-green-700'
    }

    if (status === 'Completed') {
      return 'bg-blue-100 text-blue-700'
    }

    return 'bg-orange-100 text-orange-700'
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">

      {/* Sidebar */}
      <aside className="hidden md:flex w-64 bg-green-950 text-white flex-col fixed inset-y-0 left-0 z-20">

        <div className="px-6 py-7 border-b border-green-800">
          <h1 className="text-3xl font-extrabold">
            Build<span className="text-orange-400">Pulse</span>
          </h1>

          <p className="text-green-300 text-xs mt-2">
            Construction Management
          </p>
        </div>

        <div className="px-5 py-6">
          <p className="text-green-400 text-xs font-semibold uppercase tracking-wider mb-4">
            Main Menu
          </p>

          <nav className="space-y-2">
            <a href="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl text-green-100 hover:bg-green-900">
              <LayoutDashboard size={20} />
              Dashboard
            </a>

            <a href="/sites" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-green-800 text-white">
              <Building2 size={20} />
              Construction Sites
            </a>

            <a href="/supervisors" className="flex items-center gap-3 px-4 py-3 rounded-xl text-green-100 hover:bg-green-900">
              <Users size={20} />
              Supervisors
            </a>

            <a href="/attendance" className="flex items-center gap-3 px-4 py-3 rounded-xl text-green-100 hover:bg-green-900">
              <ClipboardCheck size={20} />
              Attendance
            </a>

            <a href="/materials" className="flex items-center gap-3 px-4 py-3 rounded-xl text-green-100 hover:bg-green-900">
              <Package size={20} />
              Materials & Equipment
            </a>

            <a href="/reports" className="flex items-center gap-3 px-4 py-3 rounded-xl text-green-100 hover:bg-green-900">
              <FileText size={20} />
              Reports
            </a>
          </nav>
        </div>

        <div className="mt-auto px-5 py-6 border-t border-green-800">
          <a href="/settings" className="flex items-center gap-3 px-4 py-3 text-green-100 hover:bg-green-900 rounded-xl">
            <Settings size={20} />
            Settings
          </a>

          <a href="/login" className="flex items-center gap-3 px-4 py-3 mt-2 text-red-300 hover:bg-red-900/30 rounded-xl">
            <span>↪</span>
            Logout
          </a>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 min-w-0">

        {/* Navbar */}
        <header className="bg-white px-5 md:px-8 py-5 flex items-center justify-between shadow-sm">

          <div className="flex items-center gap-3">
            <button className="md:hidden text-gray-600">
              <Menu size={24} />
            </button>

            <div>
              <h2 className="text-xl md:text-2xl font-bold text-gray-900">
                Construction Sites
              </h2>

              <p className="text-gray-500 text-sm">
                Manage all your construction projects
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-5">
            <button className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-full">
              <Bell size={22} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>

            <div className="flex items-center gap-3 border-l pl-4">
              <div className="w-10 h-10 rounded-full bg-green-900 text-white flex items-center justify-center font-bold">
                A
              </div>

              <div className="hidden sm:block">
                <p className="text-sm font-bold text-gray-800">
                  Admin
                </p>
                <p className="text-xs text-gray-500">
                  Administrator
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className="p-5 md:p-8">

          {/* Page Heading */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Site Management
              </h2>

              <p className="text-gray-500 text-sm mt-1">
                View and manage all construction sites.
              </p>
            </div>

            <button
              onClick={openAddForm}
              className="flex items-center justify-center gap-2 bg-green-900 hover:bg-green-800 text-white px-5 py-3 rounded-xl font-semibold transition"
            >
              <Plus size={20} />
              Add New Site
            </button>
          </div>

          {/* Error Message */}
          {error && !showForm && (
            <div className="mb-5 p-4 bg-red-100 text-red-700 rounded-xl text-sm">
              {error}
            </div>
          )}

          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-7">

            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
              <p className="text-gray-500 text-sm">Active Sites</p>
              <h3 className="text-3xl font-bold text-green-700 mt-2">
                {activeCount}
              </h3>
            </div>

            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
              <p className="text-gray-500 text-sm">Completed Sites</p>
              <h3 className="text-3xl font-bold text-blue-700 mt-2">
                {completedCount}
              </h3>
            </div>

            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
              <p className="text-gray-500 text-sm">On Hold Sites</p>
              <h3 className="text-3xl font-bold text-orange-600 mt-2">
                {onHoldCount}
              </h3>
            </div>

          </div>

          {/* Search and Filter */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 mb-6">

            <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">

              <div className="flex items-center bg-gray-100 rounded-xl px-4 py-3 w-full md:max-w-md">
                <Search size={19} className="text-gray-400" />

                <input
                  type="text"
                  placeholder="Search sites, locations, supervisors..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="bg-transparent outline-none px-3 w-full text-sm"
                />
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-700"
              >
                <option value="All">All Sites</option>
                <option value="Active">Active</option>
                <option value="Completed">Completed</option>
                <option value="On Hold">On Hold</option>
              </select>

            </div>
          </div>

          {/* Site Cards */}
          {loading ? (
            <div className="bg-white rounded-2xl p-12 text-center text-gray-500">
              Loading construction sites...
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

              {filteredSites.map((site) => (
                <div
                  key={site.id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
                >

                  <div className="h-2 bg-green-800" />

                  <div className="p-6">

                    <div className="flex items-start justify-between gap-3 mb-5">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">
                          {site.name}
                        </h3>

                        <p className="flex items-center gap-1 text-sm text-gray-500 mt-2">
                          <MapPin size={15} />
                          {site.location}
                        </p>
                      </div>

                      <span className={`text-xs font-semibold px-3 py-1.5 rounded-full whitespace-nowrap ${statusStyle(site.status)}`}>
                        {site.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-5">

                      <div>
                        <p className="text-xs text-gray-500 mb-1">
                          Site Supervisor
                        </p>

                        <p className="text-sm font-semibold text-gray-800">
                          {site.supervisor}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500 mb-1">
                          Project Budget
                        </p>

                        <p className="text-sm font-semibold text-gray-800">
                          {site.budget}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500 mb-1">
                          Start Date
                        </p>

                        <p className="flex items-center gap-1 text-sm text-gray-700">
                          <CalendarDays size={14} />
                          {site.startDate}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500 mb-1">
                          Expected End Date
                        </p>

                        <p className="flex items-center gap-1 text-sm text-gray-700">
                          <CalendarDays size={14} />
                          {site.endDate || 'Not specified'}
                        </p>
                      </div>

                    </div>

                    {/* Progress */}
                    <div className="mb-5">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="font-medium text-gray-700">
                          Project Progress
                        </span>

                        <span className="font-bold text-green-800">
                          {site.progress}%
                        </span>
                      </div>

                      <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-green-700 rounded-full"
                          style={{ width: `${site.progress}%` }}
                        />
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">

                      <button
                        onClick={() => openEditForm(site)}
                        className="flex items-center gap-2 text-sm font-semibold text-blue-700 hover:bg-blue-50 px-4 py-2 rounded-lg"
                      >
                        <Pencil size={16} />
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(site.id)}
                        className="flex items-center gap-2 text-sm font-semibold text-red-600 hover:bg-red-50 px-4 py-2 rounded-lg"
                      >
                        <Trash2 size={16} />
                        Delete
                      </button>

                    </div>

                  </div>
                </div>
              ))}

            </div>
          )}

          {!loading && filteredSites.length === 0 && (
            <div className="bg-white rounded-2xl p-12 text-center text-gray-500">
              No construction sites found.
            </div>
          )}

          <p className="text-center text-gray-400 text-xs mt-8">
            © 2026 BuildPulse. All rights reserved.
          </p>

        </div>
      </main>

      {/* Add / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">

          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">

            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {editingId ? 'Edit Construction Site' : 'Add New Site'}
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Enter the construction site details below.
                </p>
              </div>

              <button
                onClick={() => setShowForm(false)}
                className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"
              >
                <X size={22} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5"
            >

              {error && (
                <div className="sm:col-span-2 p-3 bg-red-100 text-red-700 rounded-xl text-sm">
                  {error}
                </div>
              )}

              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Site Name
                </label>

                <input
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Enter site name"
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-green-700"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Location
                </label>

                <input
                  required
                  value={formData.location}
                  onChange={(e) =>
                    setFormData({ ...formData, location: e.target.value })
                  }
                  placeholder="Enter site location"
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-green-700"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Site Supervisor
                </label>

                <input
                  required
                  list="supervisor-options"
                  value={formData.supervisor}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      supervisor: e.target.value,
                    })
                  }
                  placeholder="Enter supervisor name"
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-green-700"
                />

                <datalist id="supervisor-options">
                  {supervisors.map((supervisor) => (
                    <option
                      key={supervisor.id}
                      value={supervisor.fullName}
                    />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Budget (LKR)
                </label>

                <input
                  required
                  type="number"
                  min="0"
                  value={formData.budget}
                  onChange={(e) =>
                    setFormData({ ...formData, budget: e.target.value })
                  }
                  placeholder="Enter project budget"
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-green-700"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Start Date
                </label>

                <input
                  required
                  type="date"
                  value={formData.startDate}
                  onChange={(e) =>
                    setFormData({ ...formData, startDate: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-green-700"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Expected End Date
                </label>

                <input
                  required
                  type="date"
                  min={formData.startDate || undefined}
                  value={formData.endDate}
                  onChange={(e) =>
                    setFormData({ ...formData, endDate: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-green-700"
                />
              </div>

              {editingId !== null && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Progress (%)
                    </label>

                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={formData.progress}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          progress: e.target.value,
                        })
                      }
                      className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-green-700"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Status
                    </label>

                    <select
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          status: e.target.value as SiteStatus,
                        })
                      }
                      className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-green-700"
                    >
                      <option value="Active">Active</option>
                      <option value="Completed">Completed</option>
                      <option value="On Hold">On Hold</option>
                    </select>
                  </div>
                </>
              )}

              <div className="sm:col-span-2 flex justify-end gap-3 pt-4 border-t border-gray-100">

                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false)
                    setError('')
                  }}
                  className="px-5 py-3 rounded-xl border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-3 rounded-xl bg-green-900 hover:bg-green-800 text-white font-semibold disabled:opacity-50"
                >
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Save Changes'
                      : 'Create Site'}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  )
}

export default Sites
