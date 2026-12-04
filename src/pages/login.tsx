
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import apiRequest from '../services/api'

const backgrounds = [
  '/construction-bg.png',
  '/construction-bg2.png',
  '/construction-bg3.png',
]

function Login() {
  const [role, setRole] = useState('admin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [currentBackground, setCurrentBackground] = useState(0)

  const navigate = useNavigate()

  // Background image slideshow
  useEffect(() => {
  const interval = setInterval(() => {
    setCurrentBackground(
      (prev) => (prev + 1) % backgrounds.length
    )
  }, 5000)

  return () => clearInterval(interval)
}, [])

  const handleLogin = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Please enter your email and password.')
      return
    }

    try {
      setLoading(true)

      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      })

      const user = data.user

      // Check selected role against backend role
      const isAdmin =
        user.role === 'ADMIN' ||
        user.role === 'SUPER_ADMIN'

      const isSupervisor = user.role === 'SUPERVISOR'

      if (
        (role === 'admin' && !isAdmin) ||
        (role === 'supervisor' && !isSupervisor)
      ) {
        setError(
          'Your account does not match the selected login role.'
        )
        return
      }

      // Save authentication details
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(user))

      // Reload saved system preferences
      window.dispatchEvent(
        new Event('preferences:reload')
      )

      // Navigate to dashboard
      navigate('/dashboard')

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Login failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="h-screen w-full overflow-hidden flex items-center justify-center lg:justify-end px-4 lg:px-14 py-4 relative bg-gray-900">

      {/* Smooth Background Slideshow */}
<div className="absolute inset-0 overflow-hidden">

  {backgrounds.map((image, index) => (
    <img
      key={image}
      src={image}
      alt="Construction background"
      className={`absolute inset-0 w-full h-full object-cover
        transition-opacity duration-[1500ms] ease-in-out
        ${
          currentBackground === index
            ? 'opacity-100'
            : 'opacity-0'
        }`}
    />
  ))}

</div>

{/* Dark Overlay */}
<div className="absolute inset-0 bg-black/10 z-[1]" />
      {/* Login Card */}
      <div className="relative z-10 w-full max-w-[480px] max-h-[92vh] overflow-y-auto bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8 md:p-10">

        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold text-gray-900">
            Build<span className="text-orange-500">Pulse</span>
          </h1>

          <p className="text-gray-600 text-sm mt-2">
            Construction Management System
          </p>
        </div>

        <div className="border-t border-orange-400 mb-7" />

        {/* Welcome Message */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900">
            Welcome Back
          </h2>

          <p className="text-gray-500 mt-2">
            Sign in to continue to your account.
          </p>
        </div>

        <form
          className="space-y-5"
          onSubmit={handleLogin}
        >

          {/* Role Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-3">
              Login As
            </label>

            <div className="grid grid-cols-2 gap-3">

              <button
                type="button"
                onClick={() => setRole('admin')}
                className={`py-3 rounded-xl border-2 font-semibold transition ${
                  role === 'admin'
                    ? 'border-green-900 bg-green-50 text-green-900'
                    : 'border-gray-300 text-gray-600 hover:border-green-700'
                }`}
              >
                Admin
              </button>

              <button
                type="button"
                onClick={() => setRole('supervisor')}
                className={`py-3 rounded-xl border-2 font-semibold transition ${
                  role === 'supervisor'
                    ? 'border-green-900 bg-green-50 text-green-900'
                    : 'border-gray-300 text-gray-600 hover:border-green-700'
                }`}
              >
                Site Supervisor
              </button>

            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              Email Address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              required
              className="w-full border border-gray-300 rounded-xl px-4 py-4 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="w-full border border-gray-300 rounded-xl px-4 py-4 pr-12 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
              />

              <button
                type="button"
                onClick={() =>
                  setShowPassword((prev) => !prev)
                }
                aria-label={
                  showPassword
                    ? 'Hide password'
                    : 'Show password'
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-green-900 transition"
              >
                {showPassword ? (
                  <EyeOff size={20} />
                ) : (
                  <Eye size={20} />
                )}
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
              {error}
            </div>
          )}

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-900 hover:bg-green-800 disabled:bg-gray-500 text-white font-bold py-4 rounded-xl transition duration-200"
          >
            {loading
              ? 'Signing in...'
              : `Login as ${
                  role === 'admin'
                    ? 'Admin'
                    : 'Site Supervisor'
                } →`}
          </button>

        </form>

        {/* Divider */}
        <div className="flex items-center gap-4 my-7">
          <div className="flex-1 border-t border-gray-200" />

          <span className="text-gray-500 text-sm">
            OR
          </span>

          <div className="flex-1 border-t border-gray-200" />
        </div>

        {/* Register Link */}
        <p className="text-center text-gray-600 text-sm">
          Don't have an account?{' '}
          <a
            href="/register"
            className="text-green-900 font-bold hover:text-orange-500"
          >
            Register here
          </a>
        </p>

      </div>
    </div>
  )
}

export default Login
