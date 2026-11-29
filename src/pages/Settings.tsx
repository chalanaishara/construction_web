
import { useState, useEffect } from 'react'
import apiRequest from '../services/api'
import { usePreferences } from '../context/PreferencesContext'
import toast from 'react-hot-toast'
import {
  LayoutDashboard,
  Building2,
  Users,
  ClipboardCheck,
  Package,
  FileBarChart,
  Settings as SettingsIcon,
  LogOut,
  Bell,
  Search,
  User,
  Lock,
  Globe,
  ShieldCheck,
  Save,
  Camera,
  Mail,
  Smartphone,
  Moon,
  Sun,
  Check,
} from 'lucide-react'

type Tab = 'profile' | 'security' | 'notifications' | 'system'

function Settings() {
  const [activeTab, setActiveTab] = useState<Tab>('profile')

  const {
    darkMode: globalDarkMode,
    language: globalLanguage,
    updatePreferences,
  } = usePreferences()

  const [darkMode, setDarkMode] = useState(globalDarkMode)
  const [language, setLanguage] = useState(globalLanguage)

  const [profile, setProfile] = useState({
    fullName: '',
    email: '',
    phone: '',
    position: '',
  })

  const [loadingProfile, setLoadingProfile] = useState(true)
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [loadingSettings, setLoadingSettings] = useState(true)
  const [savingNotifications, setSavingNotifications] = useState(false)
  const [savingSystem, setSavingSystem] = useState(false)

  const [notifications, setNotifications] = useState({
    email: true,
    sms: false,
    attendance: true,
    reports: true,
    materials: true,
    lowStock: true,
  })

  const [password, setPassword] = useState({
    current: '',
    new: '',
    confirm: '',
  })

  // Sync global preferences with local form values
  useEffect(() => {
    setDarkMode(globalDarkMode)
    setLanguage(globalLanguage)
  }, [globalDarkMode, globalLanguage])

  const tabs = [
    { id: 'profile', label: 'Profile Information', icon: User },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'system', label: 'System Preferences', icon: Globe },
  ] as const

  const sidebarLinks = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { label: 'Construction Sites', icon: Building2, path: '/sites' },
    { label: 'Supervisors', icon: Users, path: '/supervisors' },
    { label: 'Attendance', icon: ClipboardCheck, path: '/attendance' },
    { label: 'Materials & Equipment', icon: Package, path: '/materials' },
    { label: 'Reports', icon: FileBarChart, path: '/reports' },
    { label: 'Settings', icon: SettingsIcon, path: '/settings' },
  ]

  // Load logged-in user profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoadingProfile(true)

        const response = await apiRequest('/auth/me')

        if (response.success && response.user) {
          const user = response.user

          setProfile({
            fullName: user.fullName || '',
            email: user.email || '',
            phone: user.phone || '',
            position:
              user.role === 'SUPER_ADMIN'
                ? 'Super Administrator'
                : user.role === 'ADMIN'
                  ? 'Administrator'
                  : 'Supervisor',
          })
        }
      } catch (error) {
        console.error('Profile loading error:', error)

        toast.error(
          error instanceof Error
            ? error.message
            : 'Failed to load profile'
        )
      } finally {
        setLoadingProfile(false)
      }
    }

    fetchProfile()
  }, [])

  // Load notification preferences
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoadingSettings(true)

        const response = await apiRequest('/settings')

        if (response.success && response.settings) {
          const saved = response.settings

          setNotifications({
            email: saved.email ?? true,
            sms: saved.sms ?? false,
            attendance: saved.attendance ?? true,
            reports: saved.reports ?? true,
            materials: saved.materials ?? true,
            lowStock: saved.lowStock ?? true,
          })
        }
      } catch (error) {
        console.error('Settings loading error:', error)

        toast.error(
          error instanceof Error
            ? error.message
            : 'Failed to load settings'
        )
      } finally {
        setLoadingSettings(false)
      }
    }

    fetchSettings()
  }, [])

  // Update profile
  const handleProfileSave = async () => {
    if (!profile.fullName.trim() || !profile.email.trim()) {
      toast.error('Full name and email are required.')
      return
    }

    try {
      setSavingProfile(true)

      const response = await apiRequest('/auth/me', {
        method: 'PUT',
        body: JSON.stringify({
          fullName: profile.fullName,
          email: profile.email,
          phone: profile.phone,
        }),
      })

      if (response.success) {
        setProfile((prev) => ({
          ...prev,
          fullName: response.user.fullName,
          email: response.user.email,
          phone: response.user.phone || '',
        }))

        toast.success('Profile updated successfully!')
      }
    } catch (error) {
      console.error('Profile update error:', error)

      toast.error(
        error instanceof Error
          ? error.message
          : 'Failed to update profile'
      )
    } finally {
      setSavingProfile(false)
    }
  }

  // Change password
  const handlePasswordSave = async () => {
    if (!password.current || !password.new || !password.confirm) {
      toast.error('Please fill in all password fields.')
      return
    }

    if (password.new.length < 8) {
      toast.error('New password must contain at least 8 characters.')
      return
    }

    if (password.new !== password.confirm) {
      toast.error('New password and confirm password do not match.')
      return
    }

    try {
      setSavingPassword(true)

      const response = await apiRequest('/auth/change-password', {
        method: 'PUT',
        body: JSON.stringify({
          currentPassword: password.current,
          newPassword: password.new,
        }),
      })

      if (response.success) {
        toast.success('Password updated successfully!')

        setPassword({
          current: '',
          new: '',
          confirm: '',
        })
      }
    } catch (error) {
      console.error('Password update error:', error)

      toast.error(
        error instanceof Error
          ? error.message
          : 'Failed to update password'
      )
    } finally {
      setSavingPassword(false)
    }
  }

  // Save notification preferences
  const handleNotificationSave = async () => {
    try {
      setSavingNotifications(true)

      const response = await apiRequest('/settings', {
        method: 'PUT',
        body: JSON.stringify(notifications),
      })

      if (response.success) {
        toast.success('Notification preferences saved successfully!')
      }
    } catch (error) {
      console.error('Notification settings update error:', error)

      toast.error(
        error instanceof Error
          ? error.message
          : 'Failed to save notification preferences'
      )
    } finally {
      setSavingNotifications(false)
    }
  }

  // Save global system preferences
  const handleSystemSave = async () => {
    try {
      setSavingSystem(true)

      await updatePreferences({
        darkMode,
        language: language as 'English' | 'Sinhala',
      })

      toast.success('System preferences saved successfully!')
    } catch (error) {
      console.error('System settings update error:', error)

      toast.error(
        error instanceof Error
          ? error.message
          : 'Failed to save system preferences'
      )
    } finally {
      setSavingSystem(false)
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
            {sidebarLinks.map((item) => {
              const Icon = item.icon
              const active = item.path === '/settings'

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
                  <span>{item.label}</span>
                </a>
              )
            })}
          </nav>
        </div>

        <div className="p-5 border-t border-white/10">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center font-bold">
              {profile.fullName.charAt(0).toUpperCase() || 'A'}
            </div>

            <div>
              <p className="text-sm font-semibold">
                {profile.fullName || 'Loading...'}
              </p>
              <p className="text-xs text-gray-400">
                {profile.position}
              </p>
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

        {/* Top Navbar */}
        <header className="h-[76px] bg-white border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-10">

          <div>
            <h2 className="text-lg font-semibold text-gray-800">
              Settings
            </h2>
            <p className="text-xs text-gray-500">
              Manage your account and preferences
            </p>
          </div>

          <div className="flex items-center gap-5">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                placeholder="Search..."
                className="w-[220px] pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-orange-400"
              />
            </div>

            <button className="relative text-gray-500 hover:text-orange-500">
              <Bell size={21} />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-orange-500 rounded-full" />
            </button>

            <div className="w-9 h-9 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
              {profile.fullName.charAt(0).toUpperCase() || 'A'}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <div className="p-8 max-w-[1400px]">

          <div className="mb-7">
            <h1 className="text-2xl font-bold text-gray-800">
              Account Settings
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Update your personal information and application preferences.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[250px_1fr] gap-6">

            {/* Settings Tabs */}
            <div className="bg-white rounded-xl border border-gray-200 p-3 h-fit">
              <p className="text-xs font-semibold text-gray-400 px-3 py-3 uppercase tracking-wider">
                Settings Menu
              </p>

              <div className="space-y-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon
                  const active = activeTab === tab.id

                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm text-left transition ${
                        active
                          ? 'bg-orange-50 text-orange-600 font-semibold'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <Icon size={18} />
                      {tab.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Settings Content */}
            <div className="bg-white rounded-xl border border-gray-200 p-7">

              {/* Profile */}
              {activeTab === 'profile' && (
                <div>
                  <div className="border-b border-gray-100 pb-5 mb-6">
                    <h2 className="text-lg font-bold">
                      Profile Information
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      Update your account details and personal information.
                    </p>
                  </div>

                  <div className="flex items-center gap-5 mb-8">
                    <div className="w-20 h-20 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-3xl font-bold">
                      {profile.fullName.charAt(0).toUpperCase() || 'A'}
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-800">
                        {profile.fullName || 'Loading profile...'}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {profile.position}
                      </p>

                      <button
                        type="button"
                        className="mt-2 text-sm text-orange-600 font-medium flex items-center gap-2"
                      >
                        <Camera size={15} />
                        Change Profile Photo
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Full Name
                      </label>
                      <input
                        value={profile.fullName}
                        disabled={loadingProfile}
                        onChange={(e) =>
                          setProfile({ ...profile, fullName: e.target.value })
                        }
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm outline-none focus:border-orange-400 disabled:bg-gray-50"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={profile.email}
                        disabled={loadingProfile}
                        onChange={(e) =>
                          setProfile({ ...profile, email: e.target.value })
                        }
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm outline-none focus:border-orange-400 disabled:bg-gray-50"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Phone Number
                      </label>
                      <input
                        value={profile.phone}
                        disabled={loadingProfile}
                        onChange={(e) =>
                          setProfile({ ...profile, phone: e.target.value })
                        }
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm outline-none focus:border-orange-400 disabled:bg-gray-50"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Position
                      </label>
                      <input
                        value={profile.position}
                        readOnly
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm outline-none bg-gray-50"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end mt-8">
                    <button
                      onClick={handleProfileSave}
                      disabled={savingProfile || loadingProfile}
                      className="flex items-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white rounded-lg text-sm font-semibold transition"
                    >
                      <Save size={17} />
                      {savingProfile ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </div>
              )}

              {/* Security */}
              {activeTab === 'security' && (
                <div>
                  <div className="border-b border-gray-100 pb-5 mb-6">
                    <h2 className="text-lg font-bold">
                      Security Settings
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      Change your password to keep your account secure.
                    </p>
                  </div>

                  <div className="max-w-[600px] space-y-5">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Current Password
                      </label>
                      <input
                        type="password"
                        value={password.current}
                        onChange={(e) =>
                          setPassword({ ...password, current: e.target.value })
                        }
                        placeholder="Enter current password"
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm outline-none focus:border-orange-400"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        New Password
                      </label>
                      <input
                        type="password"
                        value={password.new}
                        onChange={(e) =>
                          setPassword({ ...password, new: e.target.value })
                        }
                        placeholder="Enter new password"
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm outline-none focus:border-orange-400"
                      />
                      <p className="text-xs text-gray-400 mt-2">
                        Password must contain at least 8 characters.
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        value={password.confirm}
                        onChange={(e) =>
                          setPassword({ ...password, confirm: e.target.value })
                        }
                        placeholder="Confirm new password"
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm outline-none focus:border-orange-400"
                      />
                    </div>

                    <button
                      onClick={handlePasswordSave}
                      disabled={savingPassword}
                      className="flex items-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white rounded-lg text-sm font-semibold transition"
                    >
                      <Lock size={17} />
                      {savingPassword ? 'Updating...' : 'Update Password'}
                    </button>
                  </div>

                  <div className="mt-9 p-5 bg-green-50 border border-green-100 rounded-lg flex gap-3">
                    <ShieldCheck
                      className="text-green-600 shrink-0"
                      size={22}
                    />
                    <div>
                      <h3 className="text-sm font-semibold text-green-800">
                        Account Protection
                      </h3>
                      <p className="text-xs text-green-700 mt-1">
                        Use a strong password and never share your login credentials with others.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Notifications */}
              {activeTab === 'notifications' && (
                <div>
                  <div className="border-b border-gray-100 pb-5 mb-6">
                    <h2 className="text-lg font-bold">
                      Notification Settings
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      Choose which notifications you want to receive.
                    </p>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <h3 className="font-semibold text-sm mb-4">
                        Notification Channels
                      </h3>

                      <div className="space-y-4">
                        <label className="flex items-center justify-between cursor-pointer">
                          <div className="flex items-center gap-3">
                            <Mail className="text-gray-500" size={20} />
                            <div>
                              <p className="text-sm font-medium">
                                Email Notifications
                              </p>
                              <p className="text-xs text-gray-500">
                                Receive updates through email.
                              </p>
                            </div>
                          </div>

                          <input
                            type="checkbox"
                            checked={notifications.email}
                            onChange={(e) =>
                              setNotifications({
                                ...notifications,
                                email: e.target.checked,
                              })
                            }
                            className="w-5 h-5 accent-orange-500"
                          />
                        </label>

                        <label className="flex items-center justify-between cursor-pointer">
                          <div className="flex items-center gap-3">
                            <Smartphone className="text-gray-500" size={20} />
                            <div>
                              <p className="text-sm font-medium">
                                SMS Notifications
                              </p>
                              <p className="text-xs text-gray-500">
                                Receive updates through SMS.
                              </p>
                            </div>
                          </div>

                          <input
                            type="checkbox"
                            checked={notifications.sms}
                            onChange={(e) =>
                              setNotifications({
                                ...notifications,
                                sms: e.target.checked,
                              })
                            }
                            className="w-5 h-5 accent-orange-500"
                          />
                        </label>
                      </div>
                    </div>

                    <div className="border-t border-gray-100 pt-6">
                      <h3 className="font-semibold text-sm mb-4">
                        Activity Notifications
                      </h3>

                      <div className="space-y-4">
                        {[
                          {
                            key: 'attendance',
                            label: 'Worker Attendance',
                            desc: 'Daily attendance updates.',
                          },
                          {
                            key: 'reports',
                            label: 'Site Progress Reports',
                            desc: 'New reports submitted by supervisors.',
                          },
                          {
                            key: 'materials',
                            label: 'Material Updates',
                            desc: 'Material stock in and stock out updates.',
                          },
                          {
                            key: 'lowStock',
                            label: 'Low Stock Alerts',
                            desc: 'Alerts when materials reach minimum stock.',
                          },
                        ].map((item) => (
                          <label
                            key={item.key}
                            className="flex items-center justify-between cursor-pointer"
                          >
                            <div>
                              <p className="text-sm font-medium">
                                {item.label}
                              </p>
                              <p className="text-xs text-gray-500">
                                {item.desc}
                              </p>
                            </div>

                            <input
                              type="checkbox"
                              checked={
                                notifications[
                                  item.key as keyof typeof notifications
                                ]
                              }
                              onChange={(e) =>
                                setNotifications({
                                  ...notifications,
                                  [item.key]: e.target.checked,
                                })
                              }
                              className="w-5 h-5 accent-orange-500"
                            />
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end mt-8">
                    <button
                      onClick={handleNotificationSave}
                      disabled={savingNotifications || loadingSettings}
                      className="flex items-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white rounded-lg text-sm font-semibold transition"
                    >
                      <Save size={17} />
                      {savingNotifications ? 'Saving...' : 'Save Preferences'}
                    </button>
                  </div>
                </div>
              )}

              {/* System Preferences */}
              {activeTab === 'system' && (
                <div>
                  <div className="border-b border-gray-100 pb-5 mb-6">
                    <h2 className="text-lg font-bold">
                      System Preferences
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      Customize your application experience.
                    </p>
                  </div>

                  <div className="space-y-7">

                    {/* Appearance */}
                    <div>
                      <h3 className="font-semibold text-sm mb-4">
                        Appearance
                      </h3>

                      <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-center gap-3">
                          {darkMode ? (
                            <Moon className="text-gray-500" size={22} />
                          ) : (
                            <Sun className="text-orange-500" size={22} />
                          )}

                          <div>
                            <p className="text-sm font-medium">
                              Dark Mode
                            </p>
                            <p className="text-xs text-gray-500">
                              Switch between light and dark appearance.
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          aria-label="Toggle dark mode"
                          aria-pressed={darkMode}
                          onClick={() => setDarkMode(!darkMode)}
                          className={`w-12 h-6 rounded-full relative transition ${
                            darkMode ? 'bg-orange-500' : 'bg-gray-300'
                          }`}
                        >
                          <span
                            className={`absolute top-1 w-4 h-4 bg-white rounded-full transition ${
                              darkMode ? 'left-7' : 'left-1'
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Language */}
                    <div>
                      <h3 className="font-semibold text-sm mb-4">
                        Language
                      </h3>

                      <div className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg">
                        <Globe className="text-gray-500" size={22} />

                        <div className="flex-1">
                          <p className="text-sm font-medium">
                            Display Language
                          </p>
                          <p className="text-xs text-gray-500">
                            Select your preferred language.
                          </p>
                        </div>

                        <select
                          value={language}
                          onChange={(e) =>
                            setLanguage(e.target.value as 'English' | 'Sinhala')
                          }
                          disabled={loadingSettings}
                          className="px-4 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-orange-400 disabled:bg-gray-50"
                        >
                          <option value="English">English</option>
                          <option value="Sinhala">සිංහල</option>
                        </select>
                      </div>
                    </div>

                    {/* System Information */}
                    <div className="bg-blue-50 border border-blue-100 rounded-lg p-5">
                      <div className="flex items-center gap-2 text-blue-700 mb-2">
                        <Check size={18} />
                        <h3 className="text-sm font-semibold">
                          BuildPulse System Information
                        </h3>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-xs text-gray-500">
                            Application
                          </p>
                          <p className="font-medium text-gray-800">
                            BuildPulse
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-500">
                            Version
                          </p>
                          <p className="font-medium text-gray-800">
                            1.0.0
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-500">
                            User Role
                          </p>
                          <p className="font-medium text-gray-800">
                            {profile.position || 'Administrator'}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-500">
                            Status
                          </p>
                          <p className="font-medium text-green-600">
                            Active
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end mt-8">
                    <button
                      onClick={handleSystemSave}
                      disabled={savingSystem || loadingSettings}
                      className="flex items-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white rounded-lg text-sm font-semibold transition"
                    >
                      <Save size={17} />
                      {savingSystem ? 'Saving...' : 'Save Settings'}
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>

          <footer className="text-center text-xs text-gray-400 mt-10">
            © 2026 BuildPulse. All rights reserved.
          </footer>

        </div>
      </main>
    </div>
  )
}

export default Settings
