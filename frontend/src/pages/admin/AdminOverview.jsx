import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Users, GraduationCap, Boxes, BookOpen, CheckCircle2, XCircle, Percent,
  QrCode, UserPlus, FileDown, CalendarClock, ArrowUpRight,
} from 'lucide-react'
import { useData } from '../../context/DataContext'
import { usePageTitle } from '../../context/AuthContext'
import { StatCard, PageHeader, StatusBadge, Avatar } from '../../components/StatCard'
import { AttendanceLineChart, AttendanceBarChart, AttendancePieChart } from '../../components/Charts'

export function useAdminStats(db) {
  return useMemo(() => {
    const today = new Date(Date.now()+19800000).toISOString().slice(0,10)
    const todayRecs = [...db.attendance,...(db.liveAttendance||[])].filter((r) => r.date === today)
    const fallbackDate = [...new Set(db.attendance.map((r) => r.date))].sort().pop()
    const recs = todayRecs
    const present = recs.filter((r) => r.status === 'present').length
    const totalPct = db.attendance.length
      ? Math.round((db.attendance.filter((r) => r.status === 'present').length / db.attendance.length) * 1000) / 10
      : 0
    return {
      today: recs[0]?.date || today,
      totalStudents: db.students.length,
      totalFaculty: db.faculty.length,
      totalClasses: db.classes.length,
      totalSubjects: db.subjects.length,
      present,
      absent: recs.length - present,
      overallPct: totalPct,
      liveToday: todayRecs.length > 0,
    }
  }, [db])
}

export function useWeeklyTrend(db) {
  return useMemo(() => {
    const days = [...new Set(db.attendance.map((r) => r.date))].sort().slice(-14)
    return days.map((d) => {
      const recs = db.attendance.filter((r) => r.date === d)
      const present = recs.filter((r) => r.status === 'present').length
      return {
        name: new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
        date: d,
        'Attendance %': recs.length ? Math.round((present / recs.length) * 100) : 0,
        Present: present,
        Absent: recs.length - present,
      }
    })
  }, [db])
}

export default function AdminOverview() {
  usePageTitle('Admin Overview')
  const { db } = useData()
  const navigate = useNavigate()
  const stats = useAdminStats(db)
  const trend = useWeeklyTrend(db)

  const deptData = useMemo(
    () =>
      db.departments.map((d) => {
        const recs = db.attendance.filter((r) => {
          const cls = db.classes.find((c) => c.id === r.classId)
          return cls?.departmentId === d.id
        })
        const present = recs.filter((r) => r.status === 'present').length
        return {
          name: d.code,
          'Attendance %': recs.length ? Math.round((present / recs.length) * 100) : 0,
        }
      }),
    [db]
  )

  const recentActivity = useMemo(
    () =>
      [...db.attendance]
        .sort((a, b) => (a.date < b.date ? 1 : -1))
        .slice(0, 8)
        .map((r) => ({
          ...r,
          student: db.students.find((s) => s.id === r.studentId),
          cls: db.classes.find((c) => c.id === r.classId),
        })),
    [db]
  )

  const todaySummary = useMemo(() => {
    const byDept = db.departments.map((d) => {
      const clsIds = db.classes.filter((c) => c.departmentId === d.id).map((c) => c.id)
      const recs = db.attendance.filter((r) => r.date === stats.today && clsIds.includes(r.classId))
      const present = recs.filter((r) => r.status === 'present').length
      return { name: d.code, present, absent: recs.length - present, total: recs.length }
    })
    return byDept
  }, [db, stats.today])

  const classWise = useMemo(
    () =>
      db.classes.map((c) => {
        const recs = db.attendance.filter((r) => r.classId === c.id)
        const present = recs.filter((r) => r.status === 'present').length
        return { name: c.name, 'Attendance %': recs.length ? Math.round((present / recs.length) * 100) : 0 }
      }),
    [db]
  )

  const sessions = useMemo(
    () =>
      db.sessions
        .filter((s) => s.status !== 'closed')
        .concat([...db.sessions].sort((a, b) => (a.date < b.date ? 1 : -1)))
        .slice(0, 5)
        .map((s) => ({
          ...s,
          cls: db.classes.find((c) => c.id === s.classId),
          sub: db.subjects.find((x) => x.id === s.subjectId),
          fac: db.faculty.find((f) => f.id === s.facultyId),
        })),
    [db]
  )

  const quickActions = [
    { label: 'Add Student', icon: UserPlus, to: '/admin/students' },
    { label: 'Add Faculty', icon: GraduationCap, to: '/admin/faculty' },
    { label: 'Generate QR', icon: QrCode, to: '/faculty/qr-generate' },
    { label: 'Export Report', icon: FileDown, to: '/admin/reports' },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Good ${new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, Administrator`}
        subtitle={`${db.departments[0] ? 'Dr. N.G.P. Arts and Science College' : ''} · ${stats.liveToday ? 'Live attendance in progress today' : `Latest records from ${new Date(stats.today).toLocaleDateString('en-IN', { day: '2-digit', month: 'long' })}`}`}
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-7 gap-4">
        <StatCard icon={Users} label="Total Students" value={stats.totalStudents} tone="primary" trend={4} />
        <StatCard icon={GraduationCap} label="Total Faculty" value={stats.totalFaculty} tone="violet" trend={2} />
        <StatCard icon={Boxes} label="Total Classes" value={stats.totalClasses} tone="teal" />
        <StatCard icon={BookOpen} label="Total Subjects" value={stats.totalSubjects} tone="warning" />
        <StatCard icon={CheckCircle2} label="Present" value={stats.present} sub={stats.liveToday ? 'Today' : 'Latest day'} tone="success" />
        <StatCard icon={XCircle} label="Absent" value={stats.absent} sub={stats.liveToday ? 'Today' : 'Latest day'} tone="danger" />
        <StatCard icon={Percent} label="Overall Attendance" value={`${stats.overallPct}%`} tone="primary" trend={1.2} />
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="font-bold text-ink-900">Attendance Overview</h3>
              <p className="text-xs text-ink-400">Daily attendance rate, last 14 working days</p>
            </div>
          </div>
          <AttendanceLineChart
            data={trend}
            series={[{ key: 'Attendance %', name: 'Attendance %', color: '#3b6bef' }]}
          />
        </div>
        <div className="card p-6">
          <h3 className="font-bold text-ink-900">Department-wise Attendance</h3>
          <p className="text-xs text-ink-400 mb-2">Average across all recorded sessions</p>
          <AttendanceBarChart data={deptData} series={[{ key: 'Attendance %', name: 'Attendance %', color: '#0d9488' }]} horizontal height={260} />
        </div>
      </div>

      {/* Weekly trend + today summary */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card p-6 lg:col-span-2">
          <h3 className="font-bold text-ink-900">Weekly Attendance Trend</h3>
          <p className="text-xs text-ink-400 mb-2">Present vs absent counts per day</p>
          <AttendanceBarChart
            data={trend.slice(-7)}
            series={[
              { key: 'Present', name: 'Present', color: '#16a34a' },
              { key: 'Absent', name: 'Absent', color: '#dc2626' },
            ]}
          />
        </div>
        <div className="card p-6">
          <h3 className="font-bold text-ink-900">Today's Summary</h3>
          <p className="text-xs text-ink-400 mb-3">Present / absent split by department</p>
          <AttendancePieChart
            data={todaySummary.filter((d) => d.total > 0).map((d) => ({ name: d.name, value: d.present }))}
            height={240}
          />
          <div className="mt-2 space-y-2">
            {todaySummary.filter((d) => d.total > 0).map((d) => (
              <div key={d.name} className="flex items-center justify-between text-sm">
                <span className="text-ink-500 font-medium">{d.name}</span>
                <span className="text-ink-900 font-semibold">{d.present}<span className="text-ink-400 font-normal">/{d.total}</span></span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activity + quick actions + sessions */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-2">
          <div className="p-6 pb-2 flex items-center justify-between">
            <h3 className="font-bold text-ink-900">Recent Attendance Activity</h3>
            <button onClick={() => navigate('/admin/attendance')} className="text-sm font-semibold text-primary-600 flex items-center gap-1 hover:gap-1.5 transition-all">
              View all <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="divide-y divide-surface-100">
            {recentActivity.map((r) => (
              <div key={r.id} className="flex items-center gap-3 px-6 py-3 hover:bg-surface-50 transition-colors">
                <Avatar name={r.student?.name || '?'} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink-900 truncate">{r.student?.name}</p>
                  <p className="text-xs text-ink-400">{r.cls?.name} · {new Date(r.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</p>
                </div>
                <StatusBadge status={r.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="font-bold text-ink-900 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-3">
              {quickActions.map(({ label, icon: Icon, to }) => (
                <button
                  key={label}
                  onClick={() => navigate(to)}
                  className="flex flex-col items-center gap-2 rounded-xl border border-surface-200 p-4 hover:border-primary-300 hover:bg-primary-50/50 hover:shadow-sm transition-all group"
                >
                  <Icon size={20} className="text-primary-600 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-semibold text-ink-700 text-center">{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-bold text-ink-900 mb-4 flex items-center gap-2">
              <CalendarClock size={17} className="text-primary-600" /> Upcoming Sessions
            </h3>
            <div className="space-y-3">
              {sessions.map((s) => (
                <div key={s.id} className="rounded-xl border border-surface-200 p-3 hover:border-primary-200 transition-colors">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-ink-900 truncate">{s.sub?.name || 'Session'}</p>
                    <StatusBadge status={s.status} />
                  </div>
                  <p className="text-xs text-ink-400 mt-1">{s.cls?.name} · {s.startTime} · {s.fac?.name?.replace(/^(Dr\.|Prof\.)\s*/, '')}</p>
                </div>
              ))}
              {!sessions.length && <p className="text-sm text-ink-400">No upcoming sessions.</p>}
            </div>
          </div>
        </div>
      </div>

      {/* Class-wise chart */}
      <div className="card p-6">
        <h3 className="font-bold text-ink-900">Class-wise Attendance</h3>
        <p className="text-xs text-ink-400 mb-2">Overall attendance percentage per class</p>
        <AttendanceBarChart data={classWise} series={[{ key: 'Attendance %', name: 'Attendance %', color: '#3b6bef' }]} height={300} />
      </div>
    </div>
  )
}
