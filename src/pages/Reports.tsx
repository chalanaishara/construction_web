
import { useEffect, useMemo, useState } from 'react'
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
  CalendarDays,
  FileText,
  CheckCircle2,
  Clock,
  Download,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react'
import apiRequest from '../services/api'

type Site = {
  id: string
  name: string
  location: string
  budget: number
  progress: number
  status: 'ACTIVE' | 'COMPLETED' | 'ON_HOLD'
  startDate: string
  endDate?: string | null
  supervisor?: {
    id: string
    fullName: string
  } | null
}

type Worker = {
  id: string
  name: string
  role: string
  siteId: string
  site?: {
    id: string
    name: string
    location: string
  }
}

type AttendanceRecord = {
  id: string
  name: string
  role: string
  siteId: string
  site?: {
    id: string
    name: string
  }
  attendance: {
    id: string
    status: 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE'
    checkIn?: string | null
  } | null
}

type InventoryItem = {
  id: string
  name: string
  category: string
  type: 'MATERIAL' | 'EQUIPMENT'
  quantity: number
  unit: string
  minStock: number
  unitCost: number
  siteId: string
  site?: {
    id: string
    name: string
  }
}

const getToday = () => {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function Reports() {
  const [sites, setSites] = useState<Site[]>([])
  const [workers, setWorkers] = useState<Worker[]>([])
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [inventory, setInventory] = useState<InventoryItem[]>([])

  const [search, setSearch] = useState('')
  const [selectedSite, setSelectedSite] = useState('All')
  const [selectedDate, setSelectedDate] = useState(getToday())

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Load all report data
  const loadReports = async () => {
    try {
      setLoading(true)
      setError('')

      const [siteResponse, workerResponse, attendanceResponse, inventoryResponse] =
        await Promise.all([
          apiRequest('/sites'),
          apiRequest('/workers'),
          apiRequest(`/attendance?date=${selectedDate}`),
          apiRequest('/inventory'),
        ])

      setSites(siteResponse.sites || [])
      setWorkers(workerResponse.workers || [])
      setAttendance(attendanceResponse.attendance || [])
      setInventory(inventoryResponse.items || [])
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load reports.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReports()
  }, [selectedDate])

  // Filter sites
  const filteredSites = useMemo(() => {
    return sites.filter(site => {
      const matchesSearch =
        site.name.toLowerCase().includes(search.toLowerCase()) ||
        site.location.toLowerCase().includes(search.toLowerCase()) ||
        (site.supervisor?.fullName || '')
          .toLowerCase()
          .includes(search.toLowerCase())

      const matchesSite =
        selectedSite === 'All' || site.id === selectedSite

      return matchesSearch && matchesSite
    })
  }, [sites, search, selectedSite])

  // Filter workers
  const filteredWorkers = useMemo(() => {
    return selectedSite === 'All'
      ? workers
      : workers.filter(worker => worker.siteId === selectedSite)
  }, [workers, selectedSite])

  // Filter attendance
  const filteredAttendance = useMemo(() => {
    return selectedSite === 'All'
      ? attendance
      : attendance.filter(record => record.siteId === selectedSite)
  }, [attendance, selectedSite])

  // Filter inventory
  const filteredInventory = useMemo(() => {
    return selectedSite === 'All'
      ? inventory
      : inventory.filter(item => item.siteId === selectedSite)
  }, [inventory, selectedSite])

  // Attendance statistics
  const presentCount = filteredAttendance.filter(
    item => item.attendance?.status === 'PRESENT'
  ).length

  const absentCount = filteredAttendance.filter(
    item => item.attendance?.status === 'ABSENT'
  ).length

  const lateCount = filteredAttendance.filter(
    item => item.attendance?.status === 'LATE'
  ).length

  const leaveCount = filteredAttendance.filter(
    item => item.attendance?.status === 'LEAVE'
  ).length

  const notMarkedCount = filteredAttendance.filter(
    item => !item.attendance
  ).length

  // Inventory statistics
  const materialCount = filteredInventory.filter(
    item => item.type === 'MATERIAL'
  ).length

  const equipmentCount = filteredInventory.filter(
    item => item.type === 'EQUIPMENT'
  ).length

  const lowStockItems = filteredInventory.filter(
    item => item.quantity <= item.minStock
  )

  const totalBudget = filteredSites.reduce(
    (total, site) => total + Number(site.budget || 0),
    0
  )

  const averageProgress = filteredSites.length
    ? Math.round(
        filteredSites.reduce(
          (total, site) => total + Number(site.progress || 0),
          0
        ) / filteredSites.length
      )
    : 0

  const activeSites = filteredSites.filter(
    site => site.status === 'ACTIVE'
  ).length

  const completedSites = filteredSites.filter(
    site => site.status === 'COMPLETED'
  ).length

  const onHoldSites = filteredSites.filter(
    site => site.status === 'ON_HOLD'
  ).length

  // CSV Export
  const exportCSV = () => {
    const rows = [
      ['BUILDPULSE - SITE REPORT'],
      ['Generated Date', getToday()],
      [],
      [
        'Site Name',
        'Location',
        'Supervisor',
        'Budget',
        'Progress',
        'Status',
        'Workers',
      ],
      ...filteredSites.map(site => [
        site.name,
        site.location,
        site.supervisor?.fullName || 'Not Assigned',
        site.budget,
        `${site.progress}%`,
        site.status,
        workers.filter(worker => worker.siteId === site.id).length,
      ]),
      [],
      ['ATTENDANCE REPORT'],
      ['Date', selectedDate],
      ['Present', presentCount],
      ['Absent', absentCount],
      ['Late', lateCount],
      ['Leave', leaveCount],
      ['Not Marked', notMarkedCount],
      [],
      ['INVENTORY REPORT'],
      ['Materials', materialCount],
      ['Equipment', equipmentCount],
      ['Low Stock Items', lowStockItems.length],
      [],
      ['LOW STOCK DETAILS'],
      ['Item', 'Category', 'Site', 'Quantity', 'Minimum Stock', 'Unit'],
      ...lowStockItems.map(item => [
        item.name,
        item.category,
        item.site?.name || 'Unknown',
        item.quantity,
        item.minStock,
        item.unit,
      ]),
    ]

    const csv = rows
      .map(row =>
        row
          .map(value => `"${String(value ?? '').replace(/"/g, '""')}"`)
          .join(',')
      )
      .join('\n')

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `BuildPulse-Reports-${selectedDate}.csv`
    link.click()

    URL.revokeObjectURL(url)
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
  />

  <SidebarLink
    icon={<FileBarChart size={19} />}
    label="Reports"
    href="/reports"
    active
  />

  <SidebarLink
    icon={<Settings size={19} />}
    label="Settings"
    href="/settings"
  />
</nav>

        <div className="border-t border-white/10 p-4">
          <a
            href="/login"
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <LogOut size={19} /> Logout
          </a>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">

        {/* Navbar */}
        <header className="flex h-20 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Reports</h2>
            <p className="text-xs text-slate-500">
              Construction reports and analytics
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={loadReports}
              title="Refresh Reports"
              className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
            >
              <RefreshCw size={19} />
            </button>

            <div className="relative">
              <Bell size={21} className="text-slate-500" />
            </div>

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
                Reports Overview
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Monitor site progress, workforce, attendance and inventory.
              </p>
            </div>

            <button
              onClick={exportCSV}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-lg bg-green-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-800 disabled:opacity-50"
            >
              <Download size={18} />
              Export Reports
            </button>
          </div>

          {/* Filters */}
          <div className="mb-7 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-3">

            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search site or supervisor..."
                className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-green-700"
              />
            </div>

            <select
              value={selectedSite}
              onChange={e => setSelectedSite(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-700"
            >
              <option value="All">All Construction Sites</option>
              {sites.map(site => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
              <CalendarDays size={18} className="text-green-800" />
              <input
                type="date"
                value={selectedDate}
                onChange={e => setSelectedDate(e.target.value)}
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="mb-6 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <span>{error}</span>
              <button
                onClick={loadReports}
                className="font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-16 text-center">
              <RefreshCw className="mx-auto animate-spin text-green-800" size={30} />
              <p className="mt-4 text-sm text-slate-500">
                Loading reports...
              </p>
            </div>
          ) : (
            <>
              {/* Summary Cards */}
              <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

                <StatCard
                  title="Total Sites"
                  value={filteredSites.length}
                  subtitle={`${activeSites} active sites`}
                  icon={<Building2 size={23} />}
                  color="bg-blue-50 text-blue-700"
                />

                <StatCard
                  title="Total Workers"
                  value={filteredWorkers.length}
                  subtitle="Registered construction workers"
                  icon={<Users size={23} />}
                  color="bg-green-50 text-green-700"
                />

                <StatCard
                  title="Present Today"
                  value={presentCount}
                  subtitle={`${absentCount} absent · ${lateCount} late`}
                  icon={<CheckCircle2 size={23} />}
                  color="bg-emerald-50 text-emerald-700"
                />

                <StatCard
                  title="Low Stock Items"
                  value={lowStockItems.length}
                  subtitle="Items at or below minimum stock"
                  icon={<AlertTriangle size={23} />}
                  color="bg-orange-50 text-orange-700"
                />
              </div>

              {/* Site Progress */}
              <div className="mb-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      Project Progress Overview
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Current progress of construction sites.
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Average Progress</p>
                    <p className="text-2xl font-bold text-green-800">
                      {averageProgress}%
                    </p>
                  </div>
                </div>

                <div className="mt-6 space-y-5">
                  {filteredSites.map(site => (
                    <div key={site.id}>
                      <div className="mb-2 flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
                        <div>
                          <span className="text-sm font-semibold text-slate-700">
                            {site.name}
                          </span>
                          <span className="ml-2 text-xs text-slate-400">
                            {site.location}
                          </span>
                        </div>
                        <span className="text-sm font-bold text-green-800">
                          {site.progress}%
                        </span>
                      </div>

                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-green-700 transition-all"
                          style={{
                            width: `${Math.min(100, Math.max(0, site.progress))}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}

                  {filteredSites.length === 0 && (
                    <p className="py-8 text-center text-sm text-slate-500">
                      No construction sites found.
                    </p>
                  )}
                </div>
              </div>

              {/* Attendance and Inventory */}
              <div className="mb-8 grid grid-cols-1 gap-5 xl:grid-cols-2">

                {/* Attendance */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        Attendance Summary
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Attendance for {selectedDate}
                      </p>
                    </div>
                    <ClipboardCheck className="text-green-800" size={24} />
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <MiniStat label="Present" value={presentCount} color="text-green-700 bg-green-50" />
                    <MiniStat label="Absent" value={absentCount} color="text-red-700 bg-red-50" />
                    <MiniStat label="Late" value={lateCount} color="text-orange-700 bg-orange-50" />
                    <MiniStat label="Leave" value={leaveCount} color="text-blue-700 bg-blue-50" />
                  </div>

                  <div className="mt-4 rounded-lg bg-slate-50 p-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Not Marked</span>
                      <span className="font-bold text-slate-800">
                        {notMarkedCount}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Inventory */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        Inventory Summary
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Materials and equipment overview.
                      </p>
                    </div>
                    <Package className="text-green-800" size={24} />
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <MiniStat label="Materials" value={materialCount} color="text-blue-700 bg-blue-50" />
                    <MiniStat label="Equipment" value={equipmentCount} color="text-purple-700 bg-purple-50" />
                  </div>

                  <div className="mt-4 rounded-lg bg-orange-50 p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-orange-800">
                        <AlertTriangle size={19} />
                        <span className="text-sm font-semibold">
                          Low Stock Items
                        </span>
                      </div>
                      <span className="text-xl font-bold text-orange-800">
                        {lowStockItems.length}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Site Report Table */}
              <div className="mb-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 p-5">
                  <h3 className="text-lg font-bold text-slate-900">
                    Construction Site Reports
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Site budget, progress, supervisor and workforce details.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[850px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-5 py-4">Site</th>
                        <th className="px-5 py-4">Supervisor</th>
                        <th className="px-5 py-4">Workers</th>
                        <th className="px-5 py-4">Budget</th>
                        <th className="px-5 py-4">Progress</th>
                        <th className="px-5 py-4">Status</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {filteredSites.map(site => (
                        <tr key={site.id} className="hover:bg-slate-50">
                          <td className="px-5 py-4">
                            <p className="font-semibold text-slate-800">
                              {site.name}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {site.location}
                            </p>
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            {site.supervisor?.fullName || 'Not Assigned'}
                          </td>

                          <td className="px-5 py-4 font-semibold">
                            {workers.filter(worker => worker.siteId === site.id).length}
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            Rs. {Number(site.budget || 0).toLocaleString()}
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-100">
                                <div
                                  className="h-full rounded-full bg-green-600"
                                  style={{
                                    width: `${Math.min(100, Math.max(0, site.progress))}%`,
                                  }}
                                />
                              </div>
                              <span className="text-xs font-semibold">
                                {site.progress}%
                              </span>
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <SiteStatusBadge status={site.status} />
                          </td>
                        </tr>
                      ))}

                      {filteredSites.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                            No sites found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Low Stock Table */}
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 p-5">
                  <h3 className="text-lg font-bold text-slate-900">
                    Low Stock Items
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Inventory items that need restocking.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-5 py-4">Item</th>
                        <th className="px-5 py-4">Category</th>
                        <th className="px-5 py-4">Site</th>
                        <th className="px-5 py-4">Current Stock</th>
                        <th className="px-5 py-4">Minimum Stock</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {lowStockItems.map(item => (
                        <tr key={item.id} className="hover:bg-slate-50">
                          <td className="px-5 py-4 font-semibold text-slate-800">
                            {item.name}
                          </td>
                          <td className="px-5 py-4 text-slate-600">
                            {item.category}
                          </td>
                          <td className="px-5 py-4 text-slate-600">
                            {item.site?.name || 'Unknown'}
                          </td>
                          <td className="px-5 py-4 font-semibold text-red-600">
                            {item.quantity} {item.unit}
                          </td>
                          <td className="px-5 py-4 text-slate-600">
                            {item.minStock} {item.unit}
                          </td>
                        </tr>
                      ))}

                      {lowStockItems.length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-5 py-12 text-center text-slate-500">
                            No low stock items found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Footer Summary */}
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="text-sm text-slate-500">Total Budget</p>
                  <p className="mt-2 text-xl font-bold text-slate-900">
                    Rs. {totalBudget.toLocaleString()}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="text-sm text-slate-500">Completed Sites</p>
                  <p className="mt-2 text-xl font-bold text-green-700">
                    {completedSites}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="text-sm text-slate-500">Sites On Hold</p>
                  <p className="mt-2 text-xl font-bold text-orange-700">
                    {onHoldSites}
                  </p>
                </div>
              </div>
            </>
          )}
        </section>
      </main>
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
          <h3 className="mt-2 text-3xl font-bold text-slate-900">
            {value}
          </h3>
        </div>
        <div className={`rounded-xl p-3 ${color}`}>
          {icon}
        </div>
      </div>
      <p className="mt-3 text-xs text-slate-400">{subtitle}</p>
    </div>
  )
}

function MiniStat({
  label,
  value,
  color,
}: {
  label: string
  value: number
  color: string
}) {
  return (
    <div className={`rounded-lg p-4 ${color}`}>
      <p className="text-xs font-medium">{label}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
    </div>
  )
}

function SiteStatusBadge({
  status,
}: {
  status: Site['status']
}) {
  const styles = {
    ACTIVE: 'bg-green-50 text-green-700',
    COMPLETED: 'bg-blue-50 text-blue-700',
    ON_HOLD: 'bg-orange-50 text-orange-700',
  }

  const labels = {
    ACTIVE: 'Active',
    COMPLETED: 'Completed',
    ON_HOLD: 'On Hold',
  }

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}>
      {labels[status]}
    </span>
  )
}

export default Reports
