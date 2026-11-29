
import { useEffect, useMemo, useState } from 'react'
import apiRequest from '../services/api'
import {
  LayoutDashboard,
  Building2,
  Users,
  ClipboardCheck,
  Package,
  FileBarChart,
  Settings,
  LogOut,
  Bell,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  UserRound,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  UserCheck,
  UserX,
  Filter,
} from 'lucide-react'

type SupervisorStatus = 'Active' | 'Inactive'

type Supervisor = {
  id: string
  name: string
  email: string
  phone: string
  site: string
  siteId: string | null
  status: SupervisorStatus
  joinedDate: string
}

type BackendSupervisor = {
  id: string
  fullName: string
  email: string
  phone: string | null
  isActive: boolean
  createdAt: string
  assignedSites: {
    id: string
    name: string
    location: string
  }[]
}

type ConstructionSite = {
  id: string
  name: string
}

type SupervisorForm = {
  name: string
  email: string
  phone: string
  site: string
  password: string
  status: SupervisorStatus
}

const emptyForm: SupervisorForm = {
  name: '',
  email: '',
  phone: '',
  site: '',
  password: '',
  status: 'Active',
}

function Supervisors() {
  const [supervisors, setSupervisors] = useState<Supervisor[]>([])
  const [constructionSites, setConstructionSites] = useState<ConstructionSite[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<SupervisorForm>(emptyForm)

  // Convert backend supervisor data to frontend format
  const mapSupervisor = (item: BackendSupervisor): Supervisor => ({
    id: item.id,
    name: item.fullName,
    email: item.email,
    phone: item.phone || '',
    site:
      item.assignedSites.map((site) => site.name).join(', ') ||
      'Not Assigned',
    siteId: item.assignedSites[0]?.id || null,
    status: item.isActive ? 'Active' : 'Inactive',
    joinedDate: item.createdAt.split('T')[0],
  })

  // Fetch supervisors and construction sites
  const fetchData = async () => {
    try {
      setLoading(true)
      setError('')

      const [supervisorData, siteData] = await Promise.all([
        apiRequest('/supervisors'),
        apiRequest('/sites'),
      ])

      setSupervisors(
        (supervisorData.supervisors as BackendSupervisor[]).map(
          mapSupervisor,
        ),
      )

      setConstructionSites(
        (siteData.sites as ConstructionSite[]).map((site) => ({
          id: site.id,
          name: site.name,
        })),
      )
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load data',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  // Statistics
  const activeCount = supervisors.filter(
    (s) => s.status === 'Active',
  ).length

  const inactiveCount = supervisors.filter(
    (s) => s.status === 'Inactive',
  ).length

  // Search and filter
  const filteredSupervisors = useMemo(() => {
    return supervisors.filter((supervisor) => {
      const matchesSearch = [
        supervisor.name,
        supervisor.email,
        supervisor.phone,
        supervisor.site,
      ].some((value) =>
        value.toLowerCase().includes(searchTerm.toLowerCase()),
      )

      const matchesStatus =
        statusFilter === 'All' ||
        supervisor.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [supervisors, searchTerm, statusFilter])

  // Open Add Modal
  const openAddModal = () => {
    setEditingId(null)
    setForm(emptyForm)
    setError('')
    setShowModal(true)
  }

  // Open Edit Modal
  const openEditModal = (supervisor: Supervisor) => {
    setEditingId(supervisor.id)

    setForm({
      name: supervisor.name,
      email: supervisor.email,
      phone: supervisor.phone,
      site: supervisor.siteId || '',
      password: '',
      status: supervisor.status,
    })

    setError('')
    setShowModal(true)
  }

  // Add / Update Supervisor
  const handleSave = async (
    e: React.FormEvent<HTMLFormElement>,
  ) => {
    e.preventDefault()

    if (!/^0\d{9}$/.test(form.phone)) {
      alert('Please enter a valid 10-digit phone number.')
      return
    }

    if (editingId === null && form.password.length < 8) {
      alert('Password must contain at least 8 characters.')
      return
    }

    try {
      setSaving(true)
      setError('')

      const payload = {
        fullName: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        siteId: form.site || null,
      }

      if (editingId !== null) {
        // Update supervisor details
        await apiRequest(`/supervisors/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        })

        // Update account status if changed
        const currentSupervisor = supervisors.find(
          (s) => s.id === editingId,
        )

        if (currentSupervisor?.status !== form.status) {
          await apiRequest(
            `/supervisors/${editingId}/status`,
            {
              method: 'PATCH',
              body: JSON.stringify({
                isActive: form.status === 'Active',
              }),
            },
          )
        }
      } else {
        // Create new supervisor
        const result = await apiRequest('/supervisors', {
          method: 'POST',
          body: JSON.stringify({
            ...payload,
            password: form.password,
          }),
        })

        // Set inactive if selected during creation
        if (form.status === 'Inactive') {
          await apiRequest(
            `/supervisors/${result.supervisor.id}/status`,
            {
              method: 'PATCH',
              body: JSON.stringify({
                isActive: false,
              }),
            },
          )
        }
      }

      await fetchData()

      setShowModal(false)
      setForm(emptyForm)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to save supervisor',
      )
    } finally {
      setSaving(false)
    }
  }

  // Delete Supervisor
  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this supervisor?',
    )

    if (!confirmed) return

    try {
      setError('')

      await apiRequest(`/supervisors/${id}`, {
        method: 'DELETE',
      })

      await fetchData()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to delete supervisor',
      )
    }
  }

  // Activate / Deactivate Supervisor
  const toggleStatus = async (id: string) => {
    const supervisor = supervisors.find(
      (item) => item.id === id,
    )

    if (!supervisor) return

    try {
      setError('')

      await apiRequest(`/supervisors/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          isActive: supervisor.status !== 'Active',
        }),
      })

      await fetchData()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to update supervisor status',
      )
    }
  }

  return (
    <div className="min-h-screen bg-[#f5f6f8] dark:bg-gray-900 flex text-gray-800 dark:text-gray-100">

      {/* Sidebar */}
      <aside className="w-[260px] bg-[#17212b] text-white flex flex-col fixed h-screen z-20">
        <div className="px-7 py-7 border-b border-white/10">
          <h1 className="text-2xl font-bold tracking-wide">
            Build<span className="text-orange-400">Pulse</span>
          </h1>

          <p className="text-xs text-gray-400 mt-1">
            Construction Management
          </p>
        </div>

        <div className="px-5 py-6 flex-1">
          <p className="text-[10px] font-semibold tracking-widest text-gray-500 mb-4 px-3">
            MAIN MENU
          </p>

          <nav className="space-y-1">
            {[
              { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
              { label: 'Construction Sites', icon: Building2, path: '/sites' },
              { label: 'Supervisors', icon: Users, path: '/supervisors' },
              { label: 'Attendance', icon: ClipboardCheck, path: '/attendance' },
              { label: 'Materials & Equipment', icon: Package, path: '/materials' },
              { label: 'Reports', icon: FileBarChart, path: '/reports' },
              { label: 'Settings', icon: Settings, path: '/settings' },
            ].map((item) => {
              const Icon = item.icon
              const active = item.path === '/supervisors'

              return (
                <a
                  key={item.label}
                  href={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition ${
                    active
                      ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                      : 'text-gray-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon size={18} />
                  {item.label}
                </a>
              )
            })}
          </nav>
        </div>

        <div className="p-5 border-t border-white/10">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center font-bold">
              A
            </div>

            <div>
              <p className="text-sm font-semibold">Admin User</p>
              <p className="text-xs text-gray-400">Administrator</p>
            </div>
          </div>

          <a
            href="/login"
            className="flex items-center gap-3 text-sm text-gray-400 hover:text-red-400 transition px-2"
          >
            <LogOut size={18} />
            Logout
          </a>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-[260px] flex-1 min-w-0">

        {/* Navbar */}
        <header className="h-[76px] bg-white border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-10">
          <div>
            <h2 className="text-lg font-semibold">Supervisors</h2>
            <p className="text-xs text-gray-500">
              Manage your site supervisors
            </p>
          </div>

          <div className="flex items-center gap-5">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search..."
                className="w-[220px] pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-orange-400"
              />
            </div>

            <button className="relative text-gray-500 hover:text-orange-500">
              <Bell size={21} />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-orange-500 rounded-full" />
            </button>

            <div className="w-9 h-9 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
              A
            </div>
          </div>
        </header>

        <div className="p-8 max-w-[1500px]">

          {/* Error Message */}
          {error && (
            <div className="mb-5 p-4 rounded-xl bg-red-50 text-red-700 border border-red-200 text-sm">
              {error}
            </div>
          )}

          {/* Page Heading */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
            <div>
              <h1 className="text-2xl font-bold">
                Supervisor Management
              </h1>

              <p className="text-sm text-gray-500 mt-1">
                Manage supervisor accounts and site assignments.
              </p>
            </div>

            <button
              onClick={openAddModal}
              className="flex items-center gap-2 px-5 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-sm font-semibold shadow-sm transition"
            >
              <Plus size={18} />
              Add Supervisor
            </button>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-7">

            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    Total Supervisors
                  </p>

                  <h2 className="text-3xl font-bold mt-2">
                    {supervisors.length}
                  </h2>
                </div>

                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                  <Users size={24} />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    Active Supervisors
                  </p>

                  <h2 className="text-3xl font-bold mt-2">
                    {activeCount}
                  </h2>
                </div>

                <div className="w-12 h-12 bg-green-50 text-green-600 rounded-xl flex items-center justify-center">
                  <UserCheck size={24} />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    Inactive Supervisors
                  </p>

                  <h2 className="text-3xl font-bold mt-2">
                    {inactiveCount}
                  </h2>
                </div>

                <div className="w-12 h-12 bg-red-50 text-red-600 rounded-xl flex items-center justify-center">
                  <UserX size={24} />
                </div>
              </div>
            </div>
          </div>

          {/* Table Section */}
          <div className="bg-white rounded-xl border border-gray-200">

            <div className="p-5 border-b border-gray-100 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-bold text-gray-800">
                  All Supervisors
                </h2>

                <p className="text-xs text-gray-500 mt-1">
                  View and manage registered supervisors
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search supervisors..."
                    className="w-[230px] pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm outline-none focus:border-orange-400"
                  />
                </div>

                <div className="relative">
                  <Filter
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="pl-9 pr-8 py-2.5 border border-gray-200 rounded-lg text-sm outline-none focus:border-orange-400 bg-white"
                  >
                    <option value="All">All Status</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Supervisor</th>
                    <th className="px-5 py-4 font-semibold">Contact Details</th>
                    <th className="px-5 py-4 font-semibold">Assigned Site</th>
                    <th className="px-5 py-4 font-semibold">Joined Date</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 font-semibold text-center">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">

                  {loading && (
                    <tr>
                      <td
                        colSpan={6}
                        className="text-center py-12 text-sm text-gray-400"
                      >
                        Loading supervisors...
                      </td>
                    </tr>
                  )}

                  {!loading &&
                    filteredSupervisors.map((supervisor) => (
                      <tr
                        key={supervisor.id}
                        className="hover:bg-gray-50 transition"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
                              {supervisor.name.charAt(0)}
                            </div>

                            <div>
                              <p className="text-sm font-semibold">
                                {supervisor.name}
                              </p>

                              <p className="text-xs text-gray-400">
                                Supervisor
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="space-y-1">
                            <p className="text-xs text-gray-600 flex items-center gap-2">
                              <Mail size={13} />
                              {supervisor.email}
                            </p>

                            <p className="text-xs text-gray-600 flex items-center gap-2">
                              <Phone size={13} />
                              {supervisor.phone}
                            </p>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-xs text-gray-700 flex items-center gap-2">
                            <MapPin size={14} className="text-orange-500" />
                            {supervisor.site || 'Not Assigned'}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-xs text-gray-600">
                          {supervisor.joinedDate}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
                              supervisor.status === 'Active'
                                ? 'bg-green-50 text-green-700'
                                : 'bg-red-50 text-red-600'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                supervisor.status === 'Active'
                                  ? 'bg-green-500'
                                  : 'bg-red-500'
                              }`}
                            />

                            {supervisor.status}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => openEditModal(supervisor)}
                              title="Edit Supervisor"
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              onClick={() => toggleStatus(supervisor.id)}
                              title="Change Status"
                              className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition"
                            >
                              <ShieldCheck size={17} />
                            </button>

                            <button
                              onClick={() => handleDelete(supervisor.id)}
                              title="Delete Supervisor"
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                  {!loading && filteredSupervisors.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="text-center py-12 text-sm text-gray-400"
                      >
                        No supervisors found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="px-5 py-4 border-t border-gray-100 text-xs text-gray-500">
              Showing {filteredSupervisors.length} of {supervisors.length} supervisors
            </div>
          </div>

          <footer className="text-center text-xs text-gray-400 mt-10">
            © 2026 BuildPulse. All rights reserved.
          </footer>
        </div>
      </main>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[600px] max-h-[90vh] overflow-y-auto">

            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <div>
                <h2 className="text-xl font-bold">
                  {editingId ? 'Edit Supervisor' : 'Add New Supervisor'}
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Enter supervisor information and assign a site.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg text-gray-500"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                {/* Full Name */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-2">
                    Full Name *
                  </label>

                  <div className="relative">
                    <UserRound
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      required
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      placeholder="Enter full name"
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg text-sm outline-none focus:border-orange-400"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Email Address *
                  </label>

                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="supervisor@example.com"
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm outline-none focus:border-orange-400"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Phone Number *
                  </label>

                  <input
                    required
                    type="tel"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="07XXXXXXXX"
                    pattern="0[0-9]{9}"
                    title="Enter a valid 10-digit phone number."
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm outline-none focus:border-orange-400"
                  />
                </div>

                {/* Password - Only for new Supervisor */}
                {!editingId && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-2">
                      Temporary Password *
                    </label>

                    <input
                      required
                      type="password"
                      minLength={8}
                      value={form.password}
                      onChange={(e) =>
                        setForm({ ...form, password: e.target.value })
                      }
                      placeholder="Enter a password (minimum 8 characters)"
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm outline-none focus:border-orange-400"
                    />

                    <p className="text-xs text-gray-500 mt-1">
                      Give this password securely to the supervisor. They can use it to log in.
                    </p>
                  </div>
                )}

                {/* Assigned Site */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-2">
                    Assigned Construction Site
                  </label>

                  <select
                    value={form.site}
                    onChange={(e) =>
                      setForm({ ...form, site: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm outline-none focus:border-orange-400 bg-white"
                  >
                    <option value="">Not Assigned</option>

                    {constructionSites.map((site) => (
                      <option key={site.id} value={site.id}>
                        {site.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Account Status */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-2">
                    Account Status
                  </label>

                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as SupervisorStatus,
                      })
                    }
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm outline-none focus:border-orange-400 bg-white"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="flex justify-end gap-3 mt-8 pt-5 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-3 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white rounded-lg text-sm font-semibold transition"
                >
                  <Save size={17} />
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Update Supervisor'
                      : 'Add Supervisor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Supervisors
