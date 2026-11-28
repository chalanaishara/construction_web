
import { useState } from 'react'

function Register() {
  const [role, setRole] = useState('supervisor')

  return (
    <div
      className="h-screen w-full bg-cover bg-center flex items-center justify-center lg:justify-end px-4 lg:px-14 py-4 relative overflow-hidden"
      style={{
        backgroundImage: "url('/construction-bg.png')",
      }}
    >
      {/* Background overlay */}
      <div className="absolute inset-0 bg-black/25" />

      {/* Register Card */}
      <div className="relative z-10 w-full max-w-[550px] max-h-[92vh] bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl flex flex-col">

        {/* Fixed Header */}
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
              Create Account
            </h2>

            <p className="text-gray-500 text-sm mt-1">
              Register for your BuildPulse account
            </p>
          </div>
        </div>

        {/* Scrollable Form Area */}
        <div className="overflow-y-auto min-h-0 px-7 pb-6">

          <form className="space-y-4">

            {/* Role Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">
                Register As
              </label>

              <div className="grid grid-cols-2 gap-3">

                <button
                  type="button"
                  onClick={() => setRole('admin')}
                  className={`py-3 rounded-lg border-2 font-semibold transition ${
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
                  className={`py-3 rounded-lg border-2 font-semibold transition ${
                    role === 'supervisor'
                      ? 'border-green-900 bg-green-50 text-green-900'
                      : 'border-gray-300 text-gray-600 hover:border-green-700'
                  }`}
                >
                  Site Supervisor
                </button>

              </div>
            </div>

            {/* Full Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-1">
                Full Name
              </label>

              <input
                type="text"
                placeholder="Enter your full name"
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
                placeholder="Enter your email address"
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
                placeholder="Enter your phone number"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
              />
            </div>

            {/* Invitation Code - Supervisor Only */}
            {role === 'supervisor' && (
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-1">
                  Invitation Code
                </label>

                <input
                  type="text"
                  placeholder="Enter invitation code"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
                />
              </div>
            )}

            {/* Admin Notice */}
            {role === 'admin' && (
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                <p className="text-orange-800 text-xs">
                  Admin accounts require authorization. Only an authorized
                  administrator can create an Admin account.
                </p>
              </div>
            )}

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-1">
                Password
              </label>

              <input
                type="password"
                placeholder="Create a password"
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
                placeholder="Confirm your password"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-green-900 hover:bg-green-800 text-white font-bold py-3 rounded-lg transition duration-200"
            >
              Create {role === 'admin' ? 'Admin' : 'Supervisor'} Account →
            </button>

          </form>

          <p className="text-center text-gray-600 text-sm mt-5">
            Already have an account?{" "}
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
