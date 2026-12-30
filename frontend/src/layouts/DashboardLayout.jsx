import { useNavigate, useLocation } from 'react-router-dom'
import { useState } from 'react'
import {
  LayoutDashboard, Users, GraduationCap, Building2, BookOpen, Boxes, UserCircle2,
  ClipboardList, BarChart3, MapPin, Bell, Settings, LogOut, QrCode, CalendarCheck,
  CalendarClock, CalendarDays, ScanLine, ChevronLeft, Menu, Baby, FileText, X,
} from 'lucide-react'
import { useData } from '../context/DataContext'
import { visibleNotifications } from '../services/notificationService'
import { useAuth } from '../context/AuthContext'
import { Avatar } from '../components/StatCard'

const NAV = {
  admin: [
    { to: '/admin', icon: LayoutDashboard, label: 'Overview' },
    { to: '/admin/students', icon: Users, label: 'Students' },
    { to: '/admin/faculty', icon: GraduationCap, label: 'Faculty' },
    { to: '/admin/departments', icon: Building2, label: 'Departments' },
    { to: '/admin/classes', icon: Boxes, label: 'Classes' },
    { to: '/admin/subjects', icon: BookOpen, label: 'Subjects' },
    { to: '/admin/parents', icon: UserCircle2, label: 'Parent Management' },
    { to: '/admin/attendance', icon: ClipboardList, label: 'Attendance Records' },
    { to: '/admin/reports', icon: BarChart3, label: 'Reports & Analytics' },
    { to: '/admin/geofencing', icon: MapPin, label: 'Geofencing Settings' },
    { to: '/admin/notifications', icon: Bell, label: 'Notifications' },
    { to: '/admin/settings', icon: Settings, label: 'Settings' },
    { to: '/admin/profile', icon: UserCircle2, label: 'Profile' },
  ],
  faculty: [
    { to: '/faculty', icon: LayoutDashboard, label: 'Overview' },
    { to: '/faculty/classes', icon: Boxes, label: 'My Classes' },
    { to: '/faculty/subjects', icon: BookOpen, label: 'My Subjects' },
    { to: '/faculty/qr-generate', icon: QrCode, label: 'Generate QR Attendance' },
    { to: '/faculty/sessions', icon: CalendarClock, label: 'Attendance Sessions' },
    { to: '/faculty/records', icon: ClipboardList, label: 'Attendance Records' },
    { to: '/faculty/students', icon: Users, label: 'Student List' },
    { to: '/faculty/reports', icon: BarChart3, label: 'Reports' },
    { to: '/faculty/notifications', icon: Bell, label: 'Notifications' },
    { to: '/faculty/profile', icon: UserCircle2, label: 'Profile' },
  ],
  student: [
    { to: '/student', icon: LayoutDashboard, label: 'Overview' },
    { to: '/student/reports', icon: FileText, label: 'Reports' },
    { to: '/student/attendance', icon: ClipboardList, label: 'My Attendance' },
    { to: '/student/subjects', icon: BookOpen, label: 'Subject-wise Attendance' },
    { to: '/student/history', icon: CalendarDays, label: 'Attendance History' },
    { to: '/student/notifications', icon: Bell, label: 'Notifications' },
    { to: '/student/profile', icon: UserCircle2, label: 'Profile' },
  ],
  parent: [
    { to: '/parent', icon: LayoutDashboard, label: 'Overview' },
    { to: '/parent/children', icon: Baby, label: 'My Child' },
    { to: '/parent/attendance', icon: ClipboardList, label: 'Attendance Details' },
    { to: '/parent/history', icon: CalendarDays, label: 'Attendance History' },
    { to: '/parent/reports', icon: FileText, label: 'Reports' },
    { to: '/parent/notifications', icon: Bell, label: 'Notifications' },
    { to: '/parent/profile', icon: UserCircle2, label: 'Profile' },
  ],
}

const EXTRA_ICONS = { '/faculty/qr-generate': QrCode }

function Logo({ collapsed }) {
  return (
    <div className="flex items-center gap-3 px-4 h-16 shrink-0">
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-sm shrink-0">
        <CalendarCheck size={19} className="text-white" />
      </div>
      {!collapsed && (
        <div className="leading-tight">
          <p className="font-bold text-ink-900 text-[15px] tracking-tight">AttendX</p>
          <p className="text-[10px] text-ink-400 font-medium -mt-0.5">Attendance System</p>
        </div>
      )}
    </div>
  )
}

export function Sidebar({ role, collapsed, setCollapsed }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { logout, user } = useAuth()
  const items = NAV[role] || []

  const nav = (
    <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
      {items.map(({ to, icon: Icon, label }) => {
        const active = pathname === to
        return (
          <button
            key={to}
            onClick={() => { navigate(to); setMobileOpen(false) }}
            className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 group ${
              active
                ? 'bg-primary-600 text-white shadow-sm shadow-primary-200'
                : 'text-ink-500 hover:bg-surface-100 hover:text-ink-900'
            }`}
          >
            <Icon size={18} className="shrink-0" strokeWidth={active ? 2.2 : 1.8} />
            {!collapsed && <span className="truncate">{label}</span>}
          </button>
        )
      })}
    </nav>
  )

  const foot = (
    <div className="p-3 border-t border-surface-200/70">
      <div className={`flex items-center gap-3 p-2 rounded-xl ${collapsed ? 'justify-center' : ''}`}>
        <Avatar name={user?.name || ''} size="sm" />
        {!collapsed && (
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink-900 truncate">{user?.name}</p>
            <p className="text-xs text-ink-400 capitalize">{role}</p>
          </div>
        )}
        {(
          <button
            onClick={logout}
            title="Logout"
            className="p-2 rounded-lg text-ink-400 hover:text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut size={16} />
          </button>
        )}
      </div>
    </div>
  )

  const inner = (
    <>
      <Logo collapsed={collapsed} />
      {nav}
      {foot}
    </>
  )

  return (
    <>
      {/* Desktop */}
      <aside
        className={`hidden lg:flex flex-col fixed inset-y-0 left-0 bg-white border-r border-surface-200/70 transition-all duration-300 z-30 ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        {inner}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-white border border-surface-200 shadow-sm flex items-center justify-center text-ink-400 hover:text-primary-600 transition-colors"
        >
          <ChevronLeft size={13} className={`transition-transform ${collapsed ? 'rotate-180' : ''}`} />
        </button>
      </aside>

      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed bottom-5 right-5 z-40 w-12 h-12 rounded-full bg-primary-600 text-white shadow-pop flex items-center justify-center"
      >
        <Menu size={20} />
      </button>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm animate-fadeIn" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-72 bg-white flex flex-col animate-fadeUp">
            <button onClick={() => setMobileOpen(false)} className="absolute top-4 right-3 p-1.5 text-ink-400 hover:text-ink-900">
              <X size={18} />
            </button>
            {inner}
          </aside>
        </div>
      )}
    </>
  )
}

export function Header({ role, title }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { db } = useData()
  const count = visibleNotifications(db,user).filter(n=>!(n.readBy||[]).includes(user.id)).length
  return (
    <header className="h-16 sticky top-0 z-20 bg-surface-50/80 backdrop-blur-lg border-b border-surface-200/70 flex items-center justify-between px-4 sm:px-8">
      <h2 className="text-sm font-semibold text-ink-500 lg:hidden truncate">{title}</h2>
      <div className="hidden lg:block" />
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(`/${role}/notifications`)}
          className="relative p-2.5 rounded-xl text-ink-500 hover:bg-white hover:text-ink-900 hover:shadow-sm transition-all"
        >
          <Bell size={19} />
          {count>0 && <span className="absolute top-0 right-0 text-[10px] bg-red-500 text-white rounded-full px-1">{count}</span>}
        </button>
        <div className="h-8 w-px bg-surface-200" />
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-ink-900 leading-tight">{user?.name}</p>
            <p className="text-xs text-ink-400 capitalize">{role}</p>
          </div>
          <button onClick={()=>navigate(`/${role}/profile`)} aria-label="Profile"><Avatar name={user?.name || ''} /></button>
        </div>
      </div>
    </header>
  )
}

export function DashboardLayout({ role, title, children }) {
  const [collapsed,setCollapsed]=useState(false)
  return (
    <div className="min-h-screen bg-surface-50">
      <Sidebar role={role} collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className={`${collapsed ? 'lg:pl-[76px]' : 'lg:pl-64'} transition-all min-w-0`}>
        <Header role={role} title={title} />
        <main className="p-4 sm:p-8 max-w-[1400px] mx-auto animate-fadeUp">{children}</main>
      </div>
    </div>
  )
}
