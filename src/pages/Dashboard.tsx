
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
  TrendingUp,
  Clock,
  AlertTriangle,
  Menu,
   ShieldCheck,
} from 'lucide-react'
import apiRequest from '../services/api'
import { usePreferences } from '../context/PreferencesContext'

interface Site {
  id: string
  name: string
  location: string
  budget: number
  progress: number
  status: 'ACTIVE' | 'COMPLETED' | 'ON_HOLD'
  startDate: string
  createdAt?: string
  supervisor?: {
    fullName: string
  } | null
}

interface Supervisor {
  id: string
  fullName: string
  isActive: boolean
}

const translations: Record<string, string> = {
  'Dashboard': 'උපකරණ පුවරුව',
  'Construction Management': 'ඉදිකිරීම් කළමනාකරණය',
  'Main Menu': 'ප්‍රධාන මෙනුව',
  'Construction Sites': 'ඉදිකිරීම් ස්ථාන',
  'Supervisors': 'අධීක්ෂකවරු',
  'Attendance': 'පැමිණීම',
  'Materials & Equipment': 'ද්‍රව්‍ය සහ උපකරණ',
  'Reports': 'වාර්තා',
  'Settings': 'සැකසුම්',
  'Logout': 'ඉවත් වන්න',
  'Welcome back,': 'නැවතත් සාදරයෙන් පිළිගනිමු,',
  'Search...': 'සොයන්න...',
  'Executive Overview': 'සමස්ත තත්ත්වය',
  'Monitor your construction operations at a glance.':
    'ඔබගේ ඉදිකිරීම් කටයුතු එකම තැනකින් නිරීක්ෂණය කරන්න.',
  'Retry': 'නැවත උත්සාහ කරන්න',
  'Total Sites': 'මුළු ඉදිකිරීම් ස්ථාන',
  'Registered construction sites': 'ලියාපදිංචි කළ ඉදිකිරීම් ස්ථාන',
  'Active Projects': 'ක්‍රියාත්මක ව්‍යාපෘති',
  'Currently running': 'දැනට ක්‍රියාත්මකයි',
  'Total Supervisors': 'මුළු අධීක්ෂකවරු',
  'Registered supervisors': 'ලියාපදිංචි කළ අධීක්ෂකවරු',
  'Completed Sites': 'අවසන් කළ ස්ථාන',
  'Successfully completed': 'සාර්ථකව අවසන් කර ඇත',
  'Project Progress': 'ව්‍යාපෘති ප්‍රගතිය',
  'Current site completion status': 'දැනට ඉදිකිරීම් ස්ථානවල ප්‍රගතිය',
  'Live Data': 'සජීවී දත්ත',
  'Loading project progress...': 'ව්‍යාපෘති ප්‍රගතිය පූරණය වෙමින්...',
  'No construction sites available.': 'ඉදිකිරීම් ස්ථාන කිසිවක් නොමැත.',
  'Site Status Overview': 'ස්ථාන තත්ත්ව සාරාංශය',
  'Current construction site statuses': 'දැනට ඉදිකිරීම් ස්ථානවල තත්ත්වය',
  'Loading site status...': 'ස්ථාන තත්ත්වය පූරණය වෙමින්...',
  'No site data available.': 'ස්ථාන දත්ත නොමැත.',
  'Active': 'ක්‍රියාත්මකයි',
  'Completed': 'අවසන්',
  'On Hold': 'තාවකාලිකව නවතා ඇත',
  'Recent Construction Sites': 'මෑතකදී එක් කළ ඉදිකිරීම් ස්ථාන',
  'Latest registered construction sites': 'අලුතින්ම ලියාපදිංචි කළ ඉදිකිරීම් ස්ථාන',
  'View All': 'සියල්ල බලන්න',
  'Loading recent sites...': 'මෑතකදී එක් කළ ස්ථාන පූරණය වෙමින්...',
  'No construction sites registered yet.': 'තවමත් ඉදිකිරීම් ස්ථාන ලියාපදිංචි කර නැත.',
  'Unable to load dashboard data': 'Dashboard දත්ත ලබාගත නොහැක',
  'Administrator': 'පරිපාලක',
  'Admin': 'පරිපාලක',
  'SUPER_ADMIN': 'ප්‍රධාන පරිපාලක',
  'ADMIN': 'පරිපාලක',
  'SUPERVISOR': 'අධීක්ෂක',
}

function Dashboard() {
  const { language } = usePreferences()

  const t = (text: string) =>
    language === 'Sinhala' ? translations[text] || text : text

  const [sites, setSites] = useState<Site[]>([])
  const [supervisors, setSupervisors] = useState<Supervisor[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const storedUser = localStorage.getItem('user')
  const user = storedUser ? JSON.parse(storedUser) : null
  const userName = user?.fullName || 'Admin'
  const userRole = user?.role || 'Administrator'

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError('')

      const sitesResponse = await apiRequest('/sites')
      const sitesData = sitesResponse.sites || []
      setSites(sitesData)

      if (user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN') {
        try {
          const supervisorsResponse = await apiRequest('/supervisors')
          setSupervisors(supervisorsResponse.supervisors || [])
        } catch (supervisorError) {
          console.error('Supervisor loading error:', supervisorError)
        }
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load dashboard data'
      )
    } finally {
      setLoading(false)
    }
  }

  const totalSites = sites.length

  const activeProjects = sites.filter(
    (site) => site.status === 'ACTIVE'
  ).length

  const completedSites = sites.filter(
    (site) => site.status === 'COMPLETED'
  ).length

  const onHoldSites = sites.filter(
    (site) => site.status === 'ON_HOLD'
  ).length

  const latestSites = [...sites]
    .sort(
      (a, b) =>
        new Date(b.createdAt || b.startDate).getTime() -
        new Date(a.createdAt || a.startDate).getTime()
    )
    .slice(0, 4)

  const stats = [
    {
      title: 'Total Sites',
      value: totalSites,
      change: 'Registered construction sites',
      icon: Building2,
      color: 'bg-blue-100 text-blue-700',
    },
    {
      title: 'Active Projects',
      value: activeProjects,
      change: 'Currently running',
      icon: TrendingUp,
      color: 'bg-green-100 text-green-700',
    },
    {
      title: 'Total Supervisors',
      value: supervisors.length,
      change: 'Registered supervisors',
      icon: Users,
      color: 'bg-purple-100 text-purple-700',
    },
    {
      title: 'Completed Sites',
      value: completedSites,
      change: 'Successfully completed',
      icon: FileText,
      color: 'bg-orange-100 text-orange-700',
    },
  ]

  return (
    <div className="min-h-screen bg-gray-100 flex">

      {/* Sidebar */}
      <aside className="hidden md:flex w-64 bg-green-950 text-white flex-col fixed inset-y-0 left-0 z-20">

        <div className="px-6 py-7 border-b border-green-800">
          <h1 className="text-3xl font-extrabold">
            Build<span className="text-orange-400">Pulse</span>
          </h1>
          <p className="text-green-300 text-xs mt-2">
            {t('Construction Management')}
          </p>
        </div>

        <div className="px-5 py-6">
          <p className="text-green-400 text-xs font-semibold uppercase tracking-wider mb-4">
            {t('Main Menu')}
          </p>

          <nav className="space-y-2">
            <a
              href="/dashboard"
              className="flex items-center gap-3 px-4 py-3 rounded-xl bg-green-800 text-white"
            >
              <LayoutDashboard size={20} />
              {t('Dashboard')}
            </a>

            <a
              href="/sites"
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-green-100 hover:bg-green-900 transition"
            >
              <Building2 size={20} />
              {t('Construction Sites')}
            </a>

            <a
              href="/supervisors"
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-green-100 hover:bg-green-900 transition"
            >
              <Users size={20} />
              {t('Supervisors')}
            </a>

            {user?.role === 'SUPER_ADMIN' && (
              <a
               href="/admin-management"
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-green-100 hover:bg-green-900 transition"
              >
              <ShieldCheck size={20} />
              Admin Management
              </a>
              )}

            <a
              href="/attendance"
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-green-100 hover:bg-green-900 transition"
            >
              <ClipboardCheck size={20} />
              {t('Attendance')}
            </a>

            <a
              href="/materials"
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-green-100 hover:bg-green-900 transition"
            >
              <Package size={20} />
              {t('Materials & Equipment')}
            </a>

            <a
              href="/reports"
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-green-100 hover:bg-green-900 transition"
            >
              <FileText size={20} />
              {t('Reports')}
            </a>
          </nav>
        </div>

        <div className="mt-auto px-5 py-6 border-t border-green-800">
          <a
            href="/settings"
            className="flex items-center gap-3 px-4 py-3 text-green-100 hover:bg-green-900 rounded-xl"
          >
            <Settings size={20} />
            {t('Settings')}
          </a>

          <button
            onClick={() => {
              localStorage.removeItem('token')
              localStorage.removeItem('user')
              localStorage.removeItem('preferences')
              window.location.href = '/login'
            }}
            className="w-full flex items-center gap-3 px-4 py-3 mt-2 text-red-300 hover:bg-red-900/30 rounded-xl"
          >
            <span>↪</span>
            {t('Logout')}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 min-w-0">

        {/* Top Navbar */}
        <header className="bg-white px-5 md:px-8 py-5 flex items-center justify-between shadow-sm">

          <div className="flex items-center gap-3">
            <button className="md:hidden text-gray-600">
              <Menu size={24} />
            </button>

            <div>
              <h2 className="text-xl md:text-2xl font-bold text-gray-900">
                {t('Dashboard')}
              </h2>
              <p className="text-gray-500 text-sm">
                {t('Welcome back,')} {userName}!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-5">

            <div className="hidden sm:flex items-center bg-gray-100 rounded-xl px-3 py-2">
              <Search size={18} className="text-gray-400" />
              <input
                type="text"
                placeholder={t('Search...')}
                className="bg-transparent outline-none px-2 w-28 md:w-40 text-sm"
              />
            </div>

            <button className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-full">
              <Bell size={22} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>

            <div className="flex items-center gap-3 border-l pl-4">
              <div className="w-10 h-10 rounded-full bg-green-900 text-white flex items-center justify-center font-bold">
                {userName.charAt(0).toUpperCase()}
              </div>

              <div className="hidden sm:block">
                <p className="text-sm font-bold text-gray-800">
                  {userName}
                </p>
                <p className="text-xs text-gray-500">
                  {t(userRole)}
                </p>
              </div>
            </div>

          </div>
        </header>

        {/* Dashboard Body */}
        <div className="p-5 md:p-8">

          <div className="mb-7">
            <h2 className="text-2xl font-bold text-gray-900">
              {t('Executive Overview')}
            </h2>
            <p className="text-gray-500 mt-1">
              {t('Monitor your construction operations at a glance.')}
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6 flex items-center gap-2">
              <AlertTriangle size={20} />
              {language === 'Sinhala' && error === 'Unable to load dashboard data'
                ? t(error)
                : error}
              <button
                onClick={fetchDashboardData}
                className="ml-auto underline font-semibold"
              >
                {t('Retry')}
              </button>
            </div>
          )}

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

            {stats.map((stat) => {
              const Icon = stat.icon

              return (
                <div
                  key={stat.title}
                  className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm font-medium">
                        {t(stat.title)}
                      </p>

                      <h3 className="text-3xl font-bold text-gray-900 mt-2">
                        {loading ? '...' : stat.value}
                      </h3>
                    </div>

                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                      <Icon size={24} />
                    </div>
                  </div>

                  <p className="text-xs text-gray-500 mt-4">
                    {t(stat.change)}
                  </p>
                </div>
              )
            })}

          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">

            {/* Project Progress */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">

              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">
                    {t('Project Progress')}
                  </h3>
                  <p className="text-gray-500 text-sm">
                    {t('Current site completion status')}
                  </p>
                </div>

                <span className="text-sm text-green-700 font-semibold">
                  {t('Live Data')}
                </span>
              </div>

              {loading ? (
                <p className="text-gray-400 text-sm">
                  {t('Loading project progress...')}
                </p>
              ) : sites.length === 0 ? (
                <p className="text-gray-400 text-sm">
                  {t('No construction sites available.')}
                </p>
              ) : (
                <div className="space-y-6">
                  {sites.slice(0, 5).map((site) => (
                    <div key={site.id}>
                      <div className="flex justify-between text-sm mb-2 gap-3">
                        <span className="font-medium text-gray-700 truncate">
                          {site.name}
                        </span>
                        <span className="font-bold text-gray-900 shrink-0">
                          {site.progress}%
                        </span>
                      </div>

                      <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-green-700 rounded-full transition-all"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(0, site.progress)
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>

            {/* Site Status Overview */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">

              <div className="mb-6">
                <h3 className="font-bold text-gray-900 text-lg">
                  {t('Site Status Overview')}
                </h3>
                <p className="text-gray-500 text-sm">
                  {t('Current construction site statuses')}
                </p>
              </div>

              {loading ? (
                <p className="text-gray-400 text-sm">
                  {t('Loading site status...')}
                </p>
              ) : totalSites === 0 ? (
                <p className="text-gray-400 text-sm">
                  {t('No site data available.')}
                </p>
              ) : (
                <>
                  <div className="flex items-end justify-around h-52 border-b border-gray-200 pb-2">

                    {[
                      {
                        label: 'Active',
                        count: activeProjects,
                        color: 'bg-green-700',
                      },
                      {
                        label: 'Completed',
                        count: completedSites,
                        color: 'bg-blue-600',
                      },
                      {
                        label: 'On Hold',
                        count: onHoldSites,
                        color: 'bg-orange-400',
                      },
                    ].map((item) => {
                      const percentage =
                        (item.count / totalSites) * 100

                      return (
                        <div
                          key={item.label}
                          className="flex flex-col items-center gap-2 h-full justify-end"
                        >
                          <span className="text-sm font-bold text-gray-700">
                            {item.count}
                          </span>

                          <div className="flex items-end h-36">
                            <div
                              className={`w-10 md:w-14 rounded-t-md ${item.color}`}
                              style={{
                                height: `${Math.max(
                                  5,
                                  percentage
                                )}%`,
                              }}
                            />
                          </div>

                          <span className="text-xs text-gray-500">
                            {t(item.label)}
                          </span>
                        </div>
                      )
                    })}

                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-5 mt-5 text-sm">
                    <span className="flex items-center gap-2 text-gray-600">
                      <span className="w-3 h-3 rounded-full bg-green-700" />
                      {t('Active')}
                    </span>

                    <span className="flex items-center gap-2 text-gray-600">
                      <span className="w-3 h-3 rounded-full bg-blue-600" />
                      {t('Completed')}
                    </span>

                    <span className="flex items-center gap-2 text-gray-600">
                      <span className="w-3 h-3 rounded-full bg-orange-400" />
                      {t('On Hold')}
                    </span>
                  </div>
                </>
              )}

            </div>
          </div>

          {/* Recent Construction Sites */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">

            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-bold text-gray-900 text-lg">
                  {t('Recent Construction Sites')}
                </h3>
                <p className="text-gray-500 text-sm">
                  {t('Latest registered construction sites')}
                </p>
              </div>

              <a
                href="/sites"
                className="text-green-800 text-sm font-semibold hover:text-orange-500"
              >
                {t('View All')}
              </a>
            </div>

            <div className="space-y-5">

              {loading ? (
                <p className="text-gray-400 text-sm">
                  {t('Loading recent sites...')}
                </p>
              ) : latestSites.length === 0 ? (
                <p className="text-gray-400 text-sm">
                  {t('No construction sites registered yet.')}
                </p>
              ) : (
                latestSites.map((site) => (
                  <div
                    key={site.id}
                    className="flex items-center gap-4"
                  >
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-blue-600 bg-blue-100">
                      <Building2 size={20} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800">
                        {site.name}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {site.location}
                      </p>
                    </div>

                    <div className="hidden sm:flex items-center gap-1 text-xs text-gray-400">
                      <Clock size={14} />
                      {new Date(
                        site.createdAt || site.startDate
                      ).toLocaleDateString(
                        language === 'Sinhala' ? 'si-LK' : 'en-US'
                      )}
                    </div>

                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-full ${
                        site.status === 'ACTIVE'
                          ? 'bg-green-100 text-green-700'
                          : site.status === 'COMPLETED'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-orange-100 text-orange-700'
                      }`}
                    >
                      {t(
                        site.status === 'ACTIVE'
                          ? 'Active'
                          : site.status === 'COMPLETED'
                            ? 'Completed'
                            : 'On Hold'
                      )}
                    </span>
                  </div>
                ))
              )}

            </div>
          </div>

          <p className="text-center text-gray-400 text-xs mt-8">
            © 2026 BuildPulse. {language === 'Sinhala' ? 'සියලුම හිමිකම් ඇවිරිණි.' : 'All rights reserved.'}
          </p>

        </div>
      </main>
    </div>
  )
}

export default Dashboard
