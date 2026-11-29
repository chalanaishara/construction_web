
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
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
  ShieldCheck,
  Plus,
  UserRound,
  Mail,
  Phone,
  Save,
  X,
  UserCheck,
} from 'lucide-react'

type AdminForm = {
  fullName: string
  email: string
  phone: string
  password: string
}

const emptyForm: AdminForm = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
}

function AdminManagement() {
  const navigate = useNavigate()

  const [form, setForm] = useState<AdminForm>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleCreateAdmin = async (
    e: React.FormEvent<HTMLFormElement>,
  ) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (!/^0\d{9}$/.test(form.phone)) {
      setError('Please enter a valid 10-digit phone number.')
      return
    }

    if (form.password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    try {
      setSaving(true)

      await apiRequest('/auth/create-admin', {
        method: 'POST',
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
          password: form.password,
        }),
      })

      setSuccess('Admin account created successfully!')
      setForm(emptyForm)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to create admin account.',
      )
    } finally {
      setSaving(false)
    }
  }

  const menuItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { label: 'Construction Sites', icon: Building2, path: '/sites' },
    { label: 'Supervisors', icon: Users, path: '/supervisors' },
    { label: 'Attendance', icon: ClipboardCheck, path: '/attendance' },
    { label: 'Materials & Equipment', icon: Package, path: '/materials' },
    { label: 'Reports', icon: FileBarChart, path: '/reports' },
    { label: 'Settings', icon: Settings, path: '/settings' },
  ]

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
            {menuItems.map((item) => {
              const Icon = item.icon

              return (
                <a
                  key={item.label}
                  href={item.path}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-gray-300 hover:bg-white/10 hover:text-white transition"
                >
                  <Icon size={18} />
                  {item.label}
                </a>
              )
            })}

            <a
              href="/admin-management"
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm bg-orange-500 text-white shadow-lg shadow-orange-500/20"
            >
              <ShieldCheck size={18} />
              Admin Management
            </a>
          </nav>
        </div>

        <div className="p-5 border-t border-white/10">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center font-bold">
              S
            </div>

            <div>
              <p className="text-sm font-semibold">Super Admin</p>
              <p className="text-xs text-gray-400">System Owner</p>
            </div>
          </div>

          <button
            onClick={() => {
              localStorage.removeItem('token')
              localStorage.removeItem('user')
              navigate('/login')
            }}
            className="flex items-center gap-3 text-sm text-gray-400 hover:text-red-400 transition px-2"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-[260px] flex-1 min-w-0">

        {/* Navbar */}
        <header className="h-[76px] bg-white border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-10">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">
              Admin Management
            </h2>
            <p className="text-xs text-gray-500">
              Manage company administrator accounts
            </p>
          </div>

          <div className="flex items-center gap-5">
            <button className="relative text-gray-500 hover:text-orange-500">
              <Bell size={21} />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-orange-500 rounded-full" />
            </button>

            <div className="w-9 h-9 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
              S
            </div>
          </div>
        </header>

        <div className="p-8 max-w-[1500px]">

          {/* Page Heading */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
            <div>
              <h1 className="text-2xl font-bold">
                Administrator Management
              </h1>

              <p className="text-sm text-gray-500 mt-1">
                Create and manage company administrator accounts.
              </p>
            </div>
          </div>

          {/* Information Card */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 mb-7">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center shrink-0">
                <ShieldCheck size={25} />
              </div>

              <div>
                <h2 className="font-bold text-gray-800">
                  Super Admin Privileges
                </h2>

                <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                  As the Super Admin, you can create administrator
                  accounts for your company. Administrators can manage
                  construction operations and supervisor accounts.
                </p>
              </div>
            </div>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-7">
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    Account Type
                  </p>

                  <h2 className="text-xl font-bold mt-2">
                    Super Admin
                  </h2>
                </div>

                <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
                  <UserCheck size={24} />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    Available Action
                  </p>

                  <h2 className="text-xl font-bold mt-2">
                    Create Admin
                  </h2>
                </div>

                <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center">
                  <Plus size={24} />
                </div>
              </div>
            </div>
          </div>

          {/* Create Admin Form */}
          <div className="bg-white rounded-xl border border-gray-200">

            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-50 text-orange-600 rounded-lg flex items-center justify-center">
                  <Plus size={21} />
                </div>

                <div>
                  <h2 className="font-bold text-gray-800">
                    Create New Administrator
                  </h2>

                  <p className="text-xs text-gray-500 mt-1">
                    Enter the details to create a new admin account.
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleCreateAdmin} className="p-6">

              {error && (
                <div className="mb-5 p-4 rounded-xl bg-red-50 text-red-700 border border-red-200 text-sm">
                  {error}
                </div>
              )}

              {success && (
                <div className="mb-5 p-4 rounded-xl bg-green-50 text-green-700 border border-green-200 text-sm">
                  {success}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                {/* Full Name */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-2 text-gray-700">
                    Full Name *
                  </label>

                  <div className="relative">
                    <UserRound
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      required
                      value={form.fullName}
                      onChange={(e) =>
                        setForm({ ...form, fullName: e.target.value })
                      }
                      placeholder="Enter administrator full name"
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg text-sm outline-none focus:border-orange-400 text-gray-800"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700">
                    Email Address *
                  </label>

                  <div className="relative">
                    <Mail
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      required
                      type="email"
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                      placeholder="admin@example.com"
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg text-sm outline-none focus:border-orange-400 text-gray-800"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700">
                    Phone Number *
                  </label>

                  <div className="relative">
                    <Phone
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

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
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg text-sm outline-none focus:border-orange-400 text-gray-800"
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-2 text-gray-700">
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
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm outline-none focus:border-orange-400 text-gray-800"
                  />

                  <p className="text-xs text-gray-500 mt-2">
                    The administrator can use this password to log in.
                    Share it securely with the account owner.
                  </p>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-3 mt-8 pt-5 border-t border-gray-100">

                <button
                  type="button"
                  onClick={() => {
                    setForm(emptyForm)
                    setError('')
                    setSuccess('')
                  }}
                  className="flex items-center gap-2 px-5 py-3 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50"
                >
                  <X size={17} />
                  Clear
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white rounded-lg text-sm font-semibold transition"
                >
                  <Save size={17} />
                  {saving ? 'Creating...' : 'Create Administrator'}
                </button>
              </div>
            </form>
          </div>

          <footer className="text-center text-xs text-gray-400 mt-10">
            © 2026 BuildPulse. All rights reserved.
          </footer>
        </div>
      </main>
    </div>
  )
}

export default AdminManagement
