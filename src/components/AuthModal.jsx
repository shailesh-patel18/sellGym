import { useEffect, useState } from 'react'
import { ArrowRight, LockOpen, Sparkles, X } from 'lucide-react'
import { apiClient, setAuthToken } from '../engine/apiClient'
import { hydrateGameDataFromServer } from '../engine/SimulationEngine'
import SellGymLogo from './SellGymLogo'

export default function AuthModal({
  isOpen,
  initialMode = 'register',
  earnedPoints = 0,
  onClose,
  onAuthSuccess,
}) {
  const [mode, setMode] = useState(initialMode) // 'register' | 'login' | 'forgot'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [resetCode, setResetCode] = useState('')
  const [resetSent, setResetSent] = useState(false)
  const [role, setRole] = useState('Solo Founder / Freelancer')
  const [startingTrack, setStartingTrack] = useState('level1')
  const [error, setError] = useState('')
  const [infoMsg, setInfoMsg] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode)
      setError('')
      setInfoMsg('')
      setResetSent(false)
    }
  }, [isOpen, initialMode])

  if (!isOpen) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    const cleanEmail = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.')
      return
    }

    if (mode === 'forgot') {
      setError('')
      setInfoMsg('')
      setLoading(true)
      try {
        if (!resetSent) {
          const res = await apiClient.forgotPassword(cleanEmail)
          setResetSent(true)
          setInfoMsg(res.message || 'Check your inbox for your 6-digit code.')
        } else {
          await apiClient.resetPassword({
            email: cleanEmail,
            code: resetCode.trim(),
            newPassword: password.trim(),
          })
          setMode('login')
          setResetSent(false)
          setInfoMsg('Password updated! Login with your new password.')
        }
      } catch (err) {
        setError(err.message || 'Could not reset password.')
      } finally {
        setLoading(false)
      }
      return
    }

    if (mode === 'register' && name.trim().length < 2) {
      setError('Please enter your name to create your player profile.')
      return
    }
    if (password.trim().length < 8) {
      setError('Please enter a password (at least 8 characters).')
      return
    }

    setError('')
    setInfoMsg('')
    setLoading(true)
    try {
      const refCode =
        typeof window !== 'undefined'
          ? new URLSearchParams(window.location.search).get('ref')
          : null

      const authRes =
        mode === 'register'
          ? await apiClient.register({
            name: name.trim(),
            email: cleanEmail,
            password: password.trim(),
            role,
            startingLevel: startingTrack === 'level2' ? 2 : 1,
            initialXp: earnedPoints,
            referredBy: refCode,
          })
          : await apiClient.login({
            email: cleanEmail,
            password: password.trim(),
          })

      setAuthToken(authRes.token)
      if (authRes.levels && authRes.levels.length > 0) {
        hydrateGameDataFromServer(authRes.levels, authRes.badges)
      } else {
        const levelPayload = await apiClient.getLevels()
        hydrateGameDataFromServer(levelPayload.levels, levelPayload.badges)
      }
      onAuthSuccess(authRes.user)
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020617]/80 backdrop-blur-sm animate-pop-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md rounded-3xl bg-[#1E293B] border-2 border-[#334155] p-6 sm:p-7 shadow-[0_25px_70px_-15px_rgba(0,0,0,0.95)] relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close login modal"
          className="absolute right-4 top-4 w-10 h-10 rounded-xl bg-[#0F172A] border border-[#334155] text-[#94A3B8] hover:text-[#F8FAFC] flex items-center justify-center cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <SellGymLogo size="sm" />

        <div className="mt-4">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#84CC16]/15 border border-[#84CC16]/40 px-3 py-1 text-xs font-extrabold text-[#A3E635]">
            <LockOpen className="w-3.5 h-3.5" />
            <span>100% Free Access • Enter Sales World</span>
          </div>

          <h2 id="auth-modal-title" className="mt-3 text-2xl font-extrabold text-[#F8FAFC]">
            {mode === 'register' ? 'Create Your Free Player Profile' : 'Welcome Back to SellGym'}
          </h2>
          {earnedPoints > 0 && (
            <p className="mt-1.5 text-xs font-bold text-[#FBBF24] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Your +{earnedPoints} PTS from the mini-sim will be saved automatically!</span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 mt-5 p-1 rounded-2xl bg-[#0F172A] border border-[#334155]">
          <button
            type="button"
            onClick={() => {
              setMode('register')
              setError('')
            }}
            className={`min-h-[44px] rounded-xl text-sm font-extrabold cursor-pointer transition-colors ${mode === 'register'
                ? 'bg-[#84CC16] text-[#0F172A]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
          >
            Register Free
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('login')
              setError('')
            }}
            className={`min-h-[44px] rounded-xl text-sm font-extrabold cursor-pointer transition-colors ${mode === 'login'
                ? 'bg-[#84CC16] text-[#0F172A]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
          >
            Login
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-3.5">
          {mode === 'register' && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-bold text-[#CBD5E1] mb-1">
                Your Name
              </label>
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#0F172A] border border-[#334155] focus:border-[#84CC16] focus:outline-none text-sm text-[#F8FAFC] placeholder-[#64748B]"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-bold text-[#CBD5E1] mb-1">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#0F172A] border border-[#334155] focus:border-[#84CC16] focus:outline-none text-sm text-[#F8FAFC] placeholder-[#64748B]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="auth-password" className="block text-xs font-bold text-[#CBD5E1]">
                {mode === 'forgot' ? (resetSent ? 'New Password' : '') : 'Password'}
              </label>
              {mode === 'login' && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('forgot')
                    setError('')
                    setInfoMsg('')
                  }}
                  className="text-xs font-bold text-[#22D3EE] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              )}
            </div>
            {(mode !== 'forgot' || resetSent) && (
              <>
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#0F172A] border border-[#334155] focus:border-[#84CC16] focus:outline-none text-sm text-[#F8FAFC] placeholder-[#64748B]"
                />
                {(mode === 'register' || (mode === 'forgot' && resetSent)) && (() => {
                  const len = password.length
                  const hasMix = /[A-Za-z]/.test(password) && /[0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)
                  const tier = len === 0 ? 0 : len < 8 ? 1 : len >= 10 && hasMix ? 3 : 2
                  const label = tier === 0 ? 'Minimum 8 characters' : tier === 1 ? 'Weak — needs 8+ chars' : tier === 2 ? 'Okay — add numbers or symbols' : 'Strong'
                  const labelColor = tier === 0 ? 'text-[#64748B]' : tier === 1 ? 'text-[#EF4444]' : tier === 2 ? 'text-[#F59E0B]' : 'text-[#84CC16]'
                  return (
                    <div className="mt-2 space-y-1">
                      <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
                        <div className={`h-1 rounded-full transition-colors ${tier >= 1 ? (tier === 1 ? 'bg-[#EF4444]' : tier === 2 ? 'bg-[#F59E0B]' : 'bg-[#84CC16]') : 'bg-[#334155]'}`} />
                        <div className={`h-1 rounded-full transition-colors ${tier >= 2 ? (tier === 2 ? 'bg-[#F59E0B]' : 'bg-[#84CC16]') : 'bg-[#334155]'}`} />
                        <div className={`h-1 rounded-full transition-colors ${tier >= 3 ? 'bg-[#84CC16]' : 'bg-[#334155]'}`} />
                      </div>
                      <p className={`text-[11px] font-medium ${labelColor}`}>{label}</p>
                    </div>
                  )
                })()}
              </>
            )}
          </div>

          {mode === 'forgot' && resetSent && (
            <div>
              <label htmlFor="auth-reset-code" className="block text-xs font-bold text-[#CBD5E1] mb-1">
                6-Digit Email Code
              </label>
              <input
                id="auth-reset-code"
                type="text"
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value)}
                placeholder="123456"
                className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#0F172A] border border-[#334155] focus:border-[#84CC16] focus:outline-none text-sm text-[#F8FAFC] placeholder-[#64748B]"
              />
            </div>
          )}

          {infoMsg && (
            <p className="text-xs font-semibold text-[#A3E635]">{infoMsg}</p>
          )}

          {mode === 'register' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="auth-role" className="block text-xs font-bold text-[#CBD5E1] mb-1">
                  Your Role
                </label>
                <select
                  id="auth-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full min-h-[48px] px-3 rounded-xl bg-[#0F172A] border border-[#334155] focus:border-[#84CC16] focus:outline-none text-xs font-semibold text-[#F8FAFC]"
                >
                  <option>Solo Founder / Freelancer</option>
                  <option>SDR / Sales Rep</option>
                  <option>Marketer / Growth Builder</option>
                </select>
              </div>
              <div>
                <label htmlFor="auth-track" className="block text-xs font-bold text-[#CBD5E1] mb-1">
                  Starting Point
                </label>
                <select
                  id="auth-track"
                  value={startingTrack}
                  onChange={(e) => setStartingTrack(e.target.value)}
                  className="w-full min-h-[48px] px-3 rounded-xl bg-[#0F172A] border border-[#334155] focus:border-[#84CC16] focus:outline-none text-xs font-semibold text-[#F8FAFC]"
                >
                  <option value="level1">Level 1 (Start Fresh)</option>
                  <option value="level2">Level 2 (Skip Basics)</option>
                </select>
              </div>
            </div>
          )}

          {error && (
            <div role="alert" className="space-y-2">
              <p className="text-xs font-semibold text-rose-400">{error}</p>
              {mode === 'register' && error.toLowerCase().includes('already exists') && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('login')
                    setError('')
                    setInfoMsg('Switched to Login — enter your password to continue.')
                  }}
                  className="text-xs font-extrabold text-[#22D3EE] hover:underline cursor-pointer"
                >
                  Switch to Login with {email.trim()} →
                </button>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-lime w-full min-h-[52px] rounded-xl font-extrabold text-base inline-flex items-center justify-center gap-2 cursor-pointer mt-2 disabled:opacity-60"
          >
            <span>
              {loading
                ? 'Connecting to Sales World...'
                : mode === 'forgot'
                  ? resetSent
                    ? 'Update Password'
                    : 'Send 6-Digit Reset Code'
                  : mode === 'register'
                    ? 'Enter Sales World Free'
                    : 'Login & Enter Simulator'}
            </span>
            <ArrowRight className="w-4 h-4 stroke-[2.75]" />
          </button>
        </form>
      </div>
    </div>
  )
}
