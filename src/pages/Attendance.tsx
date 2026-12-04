import { Link } from 'react-router-dom'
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
  Bell,
  Search,
  CalendarDays,
  CheckCircle2,
  XCircle,
  Clock,
  Pencil,
  X,
  Save,
  Plus,
  Trash2,
  Phone,
  IdCard,
} from 'lucide-react'
import apiRequest from '../services/api'

type AttendanceStatus =
  | 'Present'
  | 'Absent'
  | 'Late'
  | 'Leave'
  | 'Not Marked'

type Site = {
  id: string
  name: string
  location: string
}

type Worker = {
  id: string
  name: string
  nic: string
  phone: string
  role: string
  site: string
  siteId: string
  status: AttendanceStatus
  checkIn: string
}

type WorkerForm = {
  name: string
  nic: string
  phone: string
  role: string
  siteId: string
}

// Not Marked is NOT a backend/database status.
// Only these four statuses are saved to the backend.
const statuses: Exclude<AttendanceStatus, 'Not Marked'>[] = [
  'Present',
  'Absent',
  'Late',
  'Leave',
]

const jobRoles = [
  'Mason',
  'Carpenter',
  'Electrician',
  'Plumber',
  'Labourer',
  'Welder',
  'Painter',
  'Machine Operator',
  'Other',
]

const getToday = () => {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const emptyWorker: WorkerForm = {
  name: '',
  nic: '',
  phone: '',
  role: 'Labourer',
  siteId: '',
}

function Attendance() {
  const [workers, setWorkers] = useState<Worker[]>([])
  const [sites, setSites] = useState<Site[]>([])

  const [selectedDate, setSelectedDate] = useState(getToday())
  const [selectedSite, setSelectedSite] = useState('All')
  const [search, setSearch] = useState('')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Attendance modal
  const [editingWorker, setEditingWorker] = useState<Worker | null>(null)
  const [editStatus, setEditStatus] =
    useState<Exclude<AttendanceStatus, 'Not Marked'>>('Present')
  const [editTime, setEditTime] = useState('07:45')

  // Add / Edit worker modal
  const [showWorkerModal, setShowWorkerModal] = useState(false)
  const [workerToEdit, setWorkerToEdit] = useState<string | null>(null)
  const [workerForm, setWorkerForm] = useState<WorkerForm>(emptyWorker)

  // Load sites
  const loadSites = async () => {
    try {
      const data = await apiRequest('/sites')
      setSites(data.sites || [])
    } catch (err) {
      console.error('Load sites error:', err)
      throw err
    }
  }

  // Load attendance for selected date
  const loadAttendance = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await apiRequest(
        `/attendance?date=${selectedDate}`
      )

      const mappedWorkers: Worker[] = (data.attendance || []).map(
        (item: any) => {
          const attendance = item.attendance

          return {
            id: item.id,
            name: item.name,
            nic: item.nic,
            phone: item.phone,
            role: item.role,
            site: item.site?.name || 'Not Assigned',
            siteId: item.siteId,

            // No attendance record = Not Marked
            status: attendance
              ? attendance.status.charAt(0) +
                attendance.status.slice(1).toLowerCase()
              : 'Not Marked',

            checkIn: attendance?.checkIn
              ? convertTo12Hour(attendance.checkIn)
              : '-',
          }
        }
      )

      setWorkers(mappedWorkers)
    } catch (err) {
      console.error('Load attendance error:', err)
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load attendance'
      )
    } finally {
      setLoading(false)
    }
  }

  // Load sites and attendance
  useEffect(() => {
    const loadPageData = async () => {
      try {
        await loadSites()
        await loadAttendance()
      } catch (err) {
        console.error('Load page data error:', err)
      }
    }

    loadPageData()
  }, [selectedDate])

  // Filter workers
  const filteredWorkers = useMemo(() => {
    return workers.filter(worker => {
      const searchValue = search.toLowerCase()

      const matchesSearch =
        worker.name.toLowerCase().includes(searchValue) ||
        worker.role.toLowerCase().includes(searchValue) ||
        worker.nic.toLowerCase().includes(searchValue)

      const matchesSite =
        selectedSite === 'All' ||
        worker.siteId === selectedSite

      return matchesSearch && matchesSite
    })
  }, [workers, search, selectedSite])

  // Attendance counts
  const presentCount = filteredWorkers.filter(
    worker => worker.status === 'Present'
  ).length

  const absentCount = filteredWorkers.filter(
    worker => worker.status === 'Absent'
  ).length

  const lateCount = filteredWorkers.filter(
    worker => worker.status === 'Late'
  ).length

  const leaveCount = filteredWorkers.filter(
    worker => worker.status === 'Leave'
  ).length

  const notMarkedCount = filteredWorkers.filter(
    worker => worker.status === 'Not Marked'
  ).length

  // Absent workers only
  const absentWorkers = filteredWorkers.filter(
    worker => worker.status === 'Absent'
  )

  // Workers whose attendance has not been recorded
  const notMarkedWorkers = filteredWorkers.filter(
    worker => worker.status === 'Not Marked'
  )

  // Open Add Worker Modal
  const openAddWorker = () => {
    setWorkerToEdit(null)
    setWorkerForm({
      ...emptyWorker,
      siteId: sites[0]?.id || '',
    })
    setShowWorkerModal(true)
  }

  // Open Edit Worker Modal
  const openEditWorker = (worker: Worker) => {
    setWorkerToEdit(worker.id)

    setWorkerForm({
      name: worker.name,
      nic: worker.nic,
      phone: worker.phone,
      role: worker.role,
      siteId: worker.siteId,
    })

    setShowWorkerModal(true)
  }

  // Save Worker
  const saveWorker = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!workerForm.siteId) {
      alert('Please select a construction site.')
      return
    }

    try {
      setSaving(true)

      const payload = {
        name: workerForm.name.trim(),
        nic: workerForm.nic.trim(),
        phone: workerForm.phone.trim(),
        role: workerForm.role,
        siteId: workerForm.siteId,
      }

      if (workerToEdit) {
        await apiRequest(`/workers/${workerToEdit}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        })

        alert('Worker updated successfully.')
      } else {
        await apiRequest('/workers', {
          method: 'POST',
          body: JSON.stringify(payload),
        })

        alert('Worker added successfully.')
      }

      setShowWorkerModal(false)
      setWorkerToEdit(null)
      setWorkerForm(emptyWorker)

      await loadAttendance()
    } catch (err) {
      console.error('Save worker error:', err)

      alert(
        err instanceof Error
          ? err.message
          : 'Failed to save worker'
      )
    } finally {
      setSaving(false)
    }
  }

  // Delete Worker
  const deleteWorker = async (worker: Worker) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${worker.name}?`
    )

    if (!confirmed) return

    try {
      await apiRequest(`/workers/${worker.id}`, {
        method: 'DELETE',
      })

      alert('Worker deleted successfully.')

      await loadAttendance()
    } catch (err) {
      console.error('Delete worker error:', err)

      alert(
        err instanceof Error
          ? err.message
          : 'Failed to delete worker'
      )
    }
  }

  // Open Attendance Modal
  const openEdit = (worker: Worker) => {
    setEditingWorker(worker)

    // Not Marked is not a valid backend status.
    // Set Present as the initial selection.
    setEditStatus(
      worker.status === 'Not Marked'
        ? 'Present'
        : worker.status
    )

    setEditTime(
      worker.checkIn === '-'
        ? '07:45'
        : convertTo24Hour(worker.checkIn)
    )
  }

  // Save Attendance
  const saveAttendance = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault()

    if (!editingWorker) return

    try {
      setSaving(true)

      const payload = {
        workerId: editingWorker.id,
        date: selectedDate,
        status: editStatus.toUpperCase(),
        checkIn:
          editStatus === 'Absent' || editStatus === 'Leave'
            ? null
            : editTime,
      }

      await apiRequest('/attendance', {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      alert('Attendance saved successfully.')

      setEditingWorker(null)

      await loadAttendance()
    } catch (err) {
      console.error('Save attendance error:', err)

      alert(
        err instanceof Error
          ? err.message
          : 'Failed to save attendance'
      )
    } finally {
      setSaving(false)
    }
  }

  const totalWorkers = filteredWorkers.length

  const getPercentage = (count: number) =>
    totalWorkers > 0 ? (count / totalWorkers) * 100 : 0

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100 text-slate-800 dark:bg-gray-900 dark:text-gray-100">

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
      active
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
    />

    <SidebarLink
      icon={<Settings size={19} />}
      label="Settings"
      href="/settings"
    />
  </nav>

  <div className="border-t border-white/10 p-4">
    <Link
      to="/login"
      className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-300 hover:bg-white/10 hover:text-white"
    >
      <LogOut size={19} />
      Logout
    </Link>
  </div>
</aside>

      {/* Main Content */}
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">

        {/* Navbar */}
        <header className="flex h-20 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Worker Attendance
            </h2>
            <p className="text-xs text-slate-500">
              Monitor daily worker attendance
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative rounded-full p-2 text-slate-500 hover:bg-slate-100">
              <Bell size={21} />
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-orange-500" />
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
                Attendance Overview
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                View and manage daily worker attendance records.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 shadow-sm">
                <CalendarDays size={19} className="text-green-800" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={e => setSelectedDate(e.target.value)}
                  className="bg-transparent text-sm font-medium outline-none"
                />
              </div>

              <button
                onClick={openAddWorker}
                disabled={sites.length === 0}
                className="flex items-center justify-center gap-2 rounded-lg bg-green-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus size={19} />
                Add Worker
              </button>
            </div>
          </div>

          {/* Error / Loading */}
          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading && (
            <div className="mb-5 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-700">
              Loading attendance data...
            </div>
          )}

          {/* Summary Cards */}
          <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-5">

            <StatCard
              title="Total Workers"
              value={filteredWorkers.length}
              subtitle="Workers in selected view"
              icon={<Users size={23} />}
              color="bg-blue-50 text-blue-700"
            />

            <StatCard
              title="Present"
              value={presentCount}
              subtitle="Workers present today"
              icon={<CheckCircle2 size={23} />}
              color="bg-green-50 text-green-700"
            />

            <StatCard
              title="Absent"
              value={absentCount}
              subtitle="Workers marked absent"
              icon={<XCircle size={23} />}
              color="bg-red-50 text-red-700"
            />

            <StatCard
              title="Late / Leave"
              value={`${lateCount} / ${leaveCount}`}
              subtitle="Late arrivals and leave"
              icon={<Clock size={23} />}
              color="bg-orange-50 text-orange-700"
            />

            <StatCard
              title="Not Marked"
              value={notMarkedCount}
              subtitle="Attendance not updated yet"
              icon={<ClipboardCheck size={23} />}
              color="bg-slate-100 text-slate-700"
            />
          </div>

          {/* Attendance Summary */}
          <div className="mb-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Daily Attendance Summary
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Attendance breakdown for the selected workers.
                </p>
              </div>

              <span className="text-sm text-slate-500">
                {selectedDate}
              </span>
            </div>

            <div className="flex h-4 overflow-hidden rounded-full bg-slate-100">
              {filteredWorkers.length > 0 && (
                <>
                  <div
                    style={{ width: `${getPercentage(presentCount)}%` }}
                    className="bg-green-600"
                  />

                  <div
                    style={{ width: `${getPercentage(lateCount)}%` }}
                    className="bg-orange-500"
                  />

                  <div
                    style={{ width: `${getPercentage(absentCount)}%` }}
                    className="bg-red-500"
                  />

                  <div
                    style={{ width: `${getPercentage(leaveCount)}%` }}
                    className="bg-blue-500"
                  />

                  <div
                    style={{ width: `${getPercentage(notMarkedCount)}%` }}
                    className="bg-slate-400"
                  />
                </>
              )}
            </div>

            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm">
              <Legend color="bg-green-600" label={`Present (${presentCount})`} />
              <Legend color="bg-orange-500" label={`Late (${lateCount})`} />
              <Legend color="bg-red-500" label={`Absent (${absentCount})`} />
              <Legend color="bg-blue-500" label={`Leave (${leaveCount})`} />
              <Legend color="bg-slate-400" label={`Not Marked (${notMarkedCount})`} />
            </div>
          </div>

          {/* Absent Workers List */}
          <div className="mb-8 overflow-hidden rounded-xl border border-red-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-red-100 bg-red-50 p-5">
              <div>
                <h3 className="text-lg font-bold text-red-800">
                  Absent Workers
                </h3>
                <p className="mt-1 text-sm text-red-600">
                  Workers explicitly marked as absent.
                </p>
              </div>

              <span className="rounded-full bg-red-100 px-4 py-2 text-sm font-bold text-red-700">
                {absentWorkers.length} Absent
              </span>
            </div>

            {absentWorkers.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[800px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Worker Name</th>
                      <th className="px-5 py-4">NIC Number</th>
                      <th className="px-5 py-4">Phone</th>
                      <th className="px-5 py-4">Job Role</th>
                      <th className="px-5 py-4">Construction Site</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {absentWorkers.map(worker => (
                      <tr key={worker.id} className="transition hover:bg-red-50/50">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-100 font-bold text-red-700">
                              {worker.name.charAt(0)}
                            </div>
                            <span className="font-semibold text-slate-800">
                              {worker.name}
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {worker.nic}
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {worker.phone}
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {worker.role}
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {worker.site}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center">
                <CheckCircle2
                  size={32}
                  className="mx-auto mb-2 text-green-600"
                />
                <p className="font-semibold text-slate-700">
                  No absent workers found.
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  No workers have been marked absent for this date.
                </p>
              </div>
            )}
          </div>

          {/* Not Marked Workers List */}
          <div className="mb-8 overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100 p-5">
              <div>
                <h3 className="text-lg font-bold text-slate-800">
                  Not Marked Workers
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Workers whose attendance has not been recorded yet.
                </p>
              </div>

              <span className="rounded-full bg-slate-200 px-4 py-2 text-sm font-bold text-slate-700">
                {notMarkedWorkers.length} Not Marked
              </span>
            </div>

            {notMarkedWorkers.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[800px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Worker Name</th>
                      <th className="px-5 py-4">NIC Number</th>
                      <th className="px-5 py-4">Phone</th>
                      <th className="px-5 py-4">Job Role</th>
                      <th className="px-5 py-4">Construction Site</th>
                      <th className="px-5 py-4">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {notMarkedWorkers.map(worker => (
                      <tr key={worker.id} className="transition hover:bg-slate-50">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 font-bold text-slate-700">
                              {worker.name.charAt(0)}
                            </div>
                            <span className="font-semibold text-slate-800">
                              {worker.name}
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {worker.nic}
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {worker.phone}
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {worker.role}
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {worker.site}
                        </td>

                        <td className="px-5 py-4">
                          <button
                            onClick={() => openEdit(worker)}
                            className="flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-xs font-semibold text-green-800 hover:bg-green-100"
                          >
                            <ClipboardCheck size={15} />
                            Mark Attendance
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center">
                <CheckCircle2
                  size={32}
                  className="mx-auto mb-2 text-green-600"
                />
                <p className="font-semibold text-slate-700">
                  All workers have attendance records.
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  There are no unmarked workers for this date.
                </p>
              </div>
            )}
          </div>

          {/* Worker Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-5">
              <h3 className="text-lg font-bold text-slate-900">
                Worker Attendance List
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Search workers, manage worker details and update attendance.
              </p>

              <div className="mt-5 flex flex-col gap-3 lg:flex-row">
                <div className="relative flex-1">
                  <Search
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    size={18}
                  />

                  <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search name, job role or NIC..."
                    className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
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
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Worker</th>
                    <th className="px-5 py-4">NIC Number</th>
                    <th className="px-5 py-4">Phone</th>
                    <th className="px-5 py-4">Job Role</th>
                    <th className="px-5 py-4">Construction Site</th>
                    <th className="px-5 py-4">Check In</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredWorkers.map(worker => (
                    <tr
                      key={worker.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 font-bold text-green-800">
                            {worker.name.charAt(0)}
                          </div>

                          <span className="font-semibold text-slate-800">
                            {worker.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {worker.nic}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {worker.phone}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {worker.role}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {worker.site}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {worker.checkIn}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={worker.status} />
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEdit(worker)}
                            title="Update Attendance"
                            className="rounded-lg bg-green-50 p-2 text-green-800 hover:bg-green-100"
                          >
                            <ClipboardCheck size={17} />
                          </button>

                          <button
                            onClick={() => openEditWorker(worker)}
                            title="Edit Worker"
                            className="rounded-lg bg-blue-50 p-2 text-blue-700 hover:bg-blue-100"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            onClick={() => deleteWorker(worker)}
                            title="Delete Worker"
                            className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {!loading && filteredWorkers.length === 0 && (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-5 py-12 text-center text-slate-500"
                      >
                        No workers found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t border-slate-100 px-5 py-4 text-sm text-slate-500">
              Showing {filteredWorkers.length} of {workers.length} workers
            </div>
          </div>
        </section>
      </main>

      {/* Add / Edit Worker Modal */}
      {showWorkerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-5">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  {workerToEdit ? 'Edit Worker' : 'Add New Worker'}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Enter worker details below.
                </p>
              </div>

              <button
                onClick={() => setShowWorkerModal(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={saveWorker} className="space-y-4 p-6">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Full Name
                </label>

                <input
                  type="text"
                  required
                  minLength={3}
                  value={workerForm.name}
                  onChange={e =>
                    setWorkerForm({
                      ...workerForm,
                      name: e.target.value,
                    })
                  }
                  placeholder="Enter worker full name"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  NIC Number
                </label>

                <div className="relative">
                  <IdCard
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    required
                    value={workerForm.nic}
                    onChange={e =>
                      setWorkerForm({
                        ...workerForm,
                        nic: e.target.value,
                      })
                    }
                    placeholder="e.g. 199512345678 or 951234567V"
                    className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Phone Number
                </label>

                <div className="relative">
                  <Phone
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="tel"
                    required
                    pattern="0[0-9]{9}"
                    value={workerForm.phone}
                    onChange={e =>
                      setWorkerForm({
                        ...workerForm,
                        phone: e.target.value,
                      })
                    }
                    placeholder="07XXXXXXXX"
                    title="Enter a valid 10-digit Sri Lankan phone number"
                    className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Job Role
                </label>

                <select
                  value={workerForm.role}
                  onChange={e =>
                    setWorkerForm({
                      ...workerForm,
                      role: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-green-700"
                >
                  {jobRoles.map(role => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Assigned Construction Site
                </label>

                <select
                  required
                  value={workerForm.siteId}
                  onChange={e =>
                    setWorkerForm({
                      ...workerForm,
                      siteId: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-green-700"
                >
                  <option value="">Select Construction Site</option>

                  {sites.map(site => (
                    <option key={site.id} value={site.id}>
                      {site.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowWorkerModal(false)}
                  className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-green-900 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
                >
                  <Save size={17} />
                  {saving
                    ? 'Saving...'
                    : workerToEdit
                      ? 'Save Changes'
                      : 'Add Worker'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update Attendance Modal */}
      {editingWorker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b p-5">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Update Attendance
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {editingWorker.name}
                </p>
              </div>

              <button
                onClick={() => setEditingWorker(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={saveAttendance} className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Attendance Status
                </label>

                <select
                  value={editStatus}
                  onChange={e =>
                    setEditStatus(
                      e.target.value as Exclude<AttendanceStatus, 'Not Marked'>
                    )
                  }
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-green-700"
                >
                  {statuses.map(status => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              {editStatus !== 'Absent' && editStatus !== 'Leave' && (
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Check-in Time
                  </label>

                  <input
                    type="time"
                    value={editTime}
                    onChange={e => setEditTime(e.target.value)}
                    required
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-green-700"
                  />
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingWorker(null)}
                  className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-green-900 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
                >
                  <Save size={17} />
                  {saving ? 'Saving...' : 'Save Attendance'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function convertTo12Hour(time: string) {
  if (!time) return '-'

  const [hours, minutes] = time.split(':').map(Number)
  const suffix = hours >= 12 ? 'PM' : 'AM'
  const hour = hours % 12 || 12

  return `${String(hour).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${suffix}`
}

function convertTo24Hour(time: string) {
  const match = time.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)

  if (!match) return '07:45'

  let hours = Number(match[1])
  const minutes = match[2]
  const suffix = match[3].toUpperCase()

  if (suffix === 'PM' && hours !== 12) hours += 12
  if (suffix === 'AM' && hours === 12) hours = 0

  return `${String(hours).padStart(2, '0')}:${minutes}`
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
    <Link
      to={href}
      className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
        active
          ? 'bg-green-900 text-white'
          : 'text-slate-300 hover:bg-white/10 hover:text-white'
      }`}
    >
      {icon}
      {label}
    </Link>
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

function StatusBadge({ status }: { status: AttendanceStatus }) {
  const styles: Record<AttendanceStatus, string> = {
    Present: 'bg-green-50 text-green-700',
    Absent: 'bg-red-50 text-red-700',
    Late: 'bg-orange-50 text-orange-700',
    Leave: 'bg-blue-50 text-blue-700',
    'Not Marked': 'bg-slate-100 text-slate-600',
  }

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}>
      {status}
    </span>
  )
}

function Legend({
  color,
  label,
}: {
  color: string
  label: string
}) {
  return (
    <div className="flex items-center gap-2 text-slate-600">
      <span className={`h-3 w-3 rounded-full ${color}`} />
      {label}
    </div>
  )
}

export default Attendance
