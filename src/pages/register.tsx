
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import apiRequest from '../services/api'
import toast from 'react-hot-toast'

const backgrounds = [
  '/construction-bg.png',
  '/construction-bg2.png',
  '/construction-bg3.png',
]

function Register() {
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [invitationCode, setInvitationCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [currentBackground, setCurrentBackground] = useState(0)

  // Background slideshow
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBackground(
        (prev) => (prev + 1) % backgrounds.length
      )
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault()

    if (password !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    if (password.length < 8) {
      toast.error('Password must contain at least 8 characters')
      return
    }

    setLoading(true)

    try {
      await apiRequest('/auth/register-supervisor', {
        method: 'POST',
        body: JSON.stringify({
          fullName,
          email,
          phone,
          password,
          invitationCode,
        }),
      })

      toast.success('Supervisor account created successfully!')

      navigate('/login')
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Registration failed'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="h-screen w-full flex items-center justify-center lg:justify-end px-4 lg:px-14 py-4 relative overflow-hidden bg-gray-900">

      {/* Background Images with Smooth Fade */}
      <div className="absolute inset-0 overflow-hidden">

        {backgrounds.map((image, index) => (
          <img
            key={image}
            src={image}
            alt={`Construction background ${index + 1}`}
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

      {/* Register Card */}
      <div className="relative z-10 w-full max-w-[550px] max-h-[92vh] bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl flex flex-col">

        {/* Header */}
        <div className="shrink-0 px-7 pt-6">

          <div className="text-center">
            <h1 className="text-3xl font-extrabold text-gray-900">
              Build<span className="text-orange-500">Pulse</span>
            </h1>

            <p className="text-gray-600 text-xs mt-1">
              Construction Management System
            </p>
          </div>

          <div className="border-t border-orange-400 mt-4 mb-4" />

          <div className="text-center mb-4">
            <h2 className="text-2xl font-bold text-gray-900">
              Create Supervisor Account
            </h2>

            <p className="text-gray-500 text-sm mt-1">
              Register as a Site Supervisor
            </p>
          </div>

        </div>

        {/* Form */}
        <div className="overflow-y-auto min-h-0 px-7 pb-6">

          <form
            onSubmit={handleSubmit}
            className="space-y-4"
          >

            {/* Account Role */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <p className="text-green-900 text-sm font-semibold">
                Account Type: Site Supervisor
              </p>

              <p className="text-green-700 text-xs mt-1">
                Public registration is available for Site Supervisors only.
              </p>
            </div>

            {/* Full Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-1">
                Full Name
              </label>

              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                required
                autoComplete="name"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-1">
                Email Address
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
                autoComplete="email"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-1">
                Phone Number
              </label>

              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter your phone number"
                required
                autoComplete="tel"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
              />
            </div>

            {/* Invitation Code */}
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-1">
                Invitation Code
              </label>

              <input
                type="password"
                value={invitationCode}
                onChange={(e) => setInvitationCode(e.target.value)}
                placeholder="Enter invitation code"
                required
                autoComplete="off"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-1">
                Password
              </label>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
                required
                minLength={8}
                autoComplete="new-password"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
              />
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-1">
                Confirm Password
              </label>

              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                required
                minLength={8}
                autoComplete="new-password"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-900 hover:bg-green-800 disabled:bg-gray-500 disabled:cursor-not-allowed text-white font-bold py-3 rounded-lg transition duration-200"
            >
              {loading
                ? 'Creating Account...'
                : 'Create Supervisor Account →'}
            </button>

          </form>

          {/* Login Link */}
          <p className="text-center text-gray-600 text-sm mt-5">
            Already have an account?{' '}

            <a
              href="/login"
              className="text-green-900 font-bold hover:text-orange-500"
            >
              Login here
            </a>
          </p>

        </div>
      </div>
    </div>
  )
}

export default Register
