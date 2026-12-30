import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Input, Checkbox, Divider } from 'antd'
import {
  Mail, Lock, EyeOff, Eye, CalendarCheck, ShieldCheck,
  UserCog, GraduationCap, UserRound, HeartHandshake, ArrowRight, ScanLine,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { DEMO_ACCOUNTS } from '../../context/DataContext'

const DEMO_ENABLED = import.meta.env.VITE_ENABLE_DEMO === 'true' || (import.meta.env.DEV && import.meta.env.VITE_ENABLE_DEMO !== 'false');
const ROLE_ICONS = { admin: ShieldCheck, faculty: GraduationCap, student: UserRound, parent: HeartHandshake }

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState(DEMO_ENABLED?'admin@drngpasc.ac.in':'')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [remember, setRemember] = useState(true)
  const [selected, setSelected] = useState('admin')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const selectRole = (role) => {
    setSelected(role)
    const acct = DEMO_ACCOUNTS.find((a) => a.role === role)
    if(DEMO_ENABLED){setEmail(acct.email);setPassword('demo1234')}
    setError('')
  }

  const submit = async (e) => {
    e?.preventDefault()
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.')
      return
    }
    setLoading(true)
    setError('')
    try { const user=await login(email,password,remember); navigate(`/${user.role}`, { replace: true }) } catch(err) {setError(err.message)} finally {setLoading(false)}
  }

  return (
    <div className="min-h-screen flex bg-surface-50">
      {/* Left visual panel */}
      <div className="hidden lg:flex lg:w-[45%] relative overflow-hidden bg-gradient-to-br from-primary-700 via-primary-600 to-primary-800 flex-col justify-between p-12">
        <div className="absolute inset-0 opacity-[0.08]" style={{ backgroundImage: 'radial-gradient(circle at 20% 30%, white 2px, transparent 2px)', backgroundSize: '42px 42px' }} />
        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center">
              <CalendarCheck size={22} className="text-white" />
            </div>
            <div>
              <p className="text-white font-bold text-lg tracking-tight">AttendX</p>
              <p className="text-primary-100 text-xs">Unified Attendance Platform</p>
            </div>
          </div>
        </div>

        <div className="relative">
          <h1 className="text-4xl font-bold text-white leading-tight tracking-tight">
            QR-based attendance,<br />reimagined for campus.
          </h1>
          <p className="text-primary-100 mt-4 max-w-md leading-relaxed">
            One unified system for administrators, faculty, students and parents —
            contactless QR attendance with geofencing, live analytics and instant reports.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-4 max-w-md">
            {[
              { icon: ScanLine, title: 'QR Sessions', desc: 'Contactless check-in' },
              { icon: ShieldCheck, title: 'Geofenced', desc: 'Campus-only scanning' },
              { icon: UserCog, title: '4 Roles', desc: 'Admin to parent' },
              { icon: HeartHandshake, title: 'Live Reports', desc: 'Real-time analytics' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-white/10 backdrop-blur rounded-2xl p-4 border border-white/10">
                <Icon size={20} className="text-white mb-2" />
                <p className="text-white text-sm font-semibold">{title}</p>
                <p className="text-primary-100 text-xs">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-primary-200 text-xs">Dr. N.G.P. Arts and Science College · Coimbatore</p>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md animate-fadeUp">
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
              <CalendarCheck size={20} className="text-white" />
            </div>
            <p className="font-bold text-xl text-ink-900">AttendX</p>
          </div>

          <h2 className="text-2xl font-bold text-ink-900 tracking-tight">Welcome back</h2>
          <p className="text-sm text-ink-500 mt-1">Sign in to your AttendX workspace</p>

          {/* Role picker */}
          <div className="grid grid-cols-4 gap-2 mt-6">
            {DEMO_ACCOUNTS.map((a) => {
              const Icon = ROLE_ICONS[a.role]
              const active = selected === a.role
              return (
                <button
                  key={a.role}
                  type="button"
                  onClick={() => selectRole(a.role)}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 transition-all duration-200 ${
                    active
                      ? 'border-primary-500 bg-primary-50 shadow-sm shadow-primary-100'
                      : 'border-surface-200 bg-white hover:border-primary-300'
                  }`}
                >
                  <Icon size={18} className={active ? 'text-primary-600' : 'text-ink-400'} />
                  <span className={`text-[11px] font-semibold ${active ? 'text-primary-700' : 'text-ink-500'}`}>{a.label}</span>
                </button>
              )
            })}
          </div>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-semibold text-ink-700 block mb-1.5">Email</label>
              <Input
                size="large"
                prefix={<Mail size={15} className="text-ink-400" />}
                placeholder="you@drngpasc.ac.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="!rounded-xl"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-ink-700 block mb-1.5">Password</label>
              <Input
                size="large"
                type={showPwd ? 'text' : 'password'}
                prefix={<Lock size={15} className="text-ink-400" />}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                suffix={
                  <button type="button" onClick={() => setShowPwd((s) => !s)} className="text-ink-400 hover:text-ink-700">
                    {showPwd ? <Eye size={16} /> : <EyeOff size={16} />}
                  </button>
                }
                className="!rounded-xl"
              />
            </div>

            {error && <p className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

            <div className="flex items-center justify-between">
              <Checkbox checked={remember} onChange={(e) => setRemember(e.target.checked)} className="text-sm text-ink-500">
                Remember me
              </Checkbox>
              <button
                type="button"
                onClick={() => setError('Contact your institution administrator for password recovery.')}
                className="text-sm font-semibold text-primary-600 hover:text-primary-700"
              >
                Forgot password?
              </button>
            </div>

            <Button type="primary" htmlType="submit" size="large" loading={loading} block className="!rounded-xl !h-11 !font-semibold">
              Sign in <ArrowRight size={16} />
            </Button>

            {DEMO_ENABLED&&<><Divider className="!my-4"><span className="text-xs text-ink-400">Demo credentials</span></Divider>

            <div className="bg-surface-100 rounded-xl p-3.5 text-xs text-ink-500 leading-relaxed">
              <p><span className="font-semibold text-ink-700">Email:</span> pre-filled per role.</p>
              <p className="mt-1">All demo accounts use <span className="font-mono bg-white px-1.5 py-0.5 rounded border border-surface-200">demo1234</span></p>
            </div></>}
          </form>
        </div>
      </div>
    </div>
  )
}
