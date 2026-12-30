import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Boxes, BookOpen, Users, CalendarClock, CheckCircle2, XCircle, QrCode, ArrowUpRight } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { usePageTitle, useAuth } from '../../context/AuthContext'
import { StatCard, PageHeader, StatusBadge, Avatar } from '../../components/StatCard'
import { AttendanceLineChart, AttendanceBarChart, PercentageRing } from '../../components/Charts'

export default function FacultyOverview() {
  usePageTitle('Faculty Overview')
  const { db } = useData()
  const navigate = useNavigate()

  const {user}=useAuth()
  const myFaculty = db.faculty.find(f=>f.id===user.id)||{id:user.id,classIds:[],name:user.name} // demo faculty = first record (Prof. S. Vasanth Kumar)

  const myClasses = useMemo(() => db.classes.filter((c) => myFaculty.classIds?.includes(c.id) || c.classTeacherId === myFaculty.id || db.subjects.some(s=>s.facultyId===myFaculty.id&&s.classIds?.includes(c.id))), [db, myFaculty])
  const mySubjects = useMemo(() => db.subjects.filter((s) => s.facultyId === myFaculty.id), [db, myFaculty])
  const classIds = myClasses.map((c) => c.id)
  const myStudents = useMemo(() => db.students.filter((s) => classIds.includes(s.classId)), [db, classIds])
  const myRecords = useMemo(() => db.attendance.filter((r) => classIds.includes(r.classId)), [db, classIds])

  const today = new Date(Date.now()+19800000).toISOString().slice(0,10)
  const fallbackDate = [...new Set(db.attendance.map((r) => r.date))].sort().pop()
  const activeDate = today
  const todayRecs = [...myRecords,...(db.liveAttendance||[])].filter((r) => r.date === activeDate)

  const trend = useMemo(() => {
    const dates = [...new Set(myRecords.map((r) => r.date))].sort().slice(-10)
    return dates.map((d) => {
      const recs = myRecords.filter((r) => r.date === d)
      const present = recs.filter((r) => r.status === 'present').length
      return {
        name: new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
        'Attendance %': recs.length ? Math.round((present / recs.length) * 100) : 0,
      }
    })
  }, [myRecords])

  const subjectWise = useMemo(
    () =>
      mySubjects.map((s) => {
        const recs = myRecords.filter((r) => r.subjectId === s.id)
        return { name: s.code, 'Attendance %': recs.length ? Math.round((recs.filter((r) => r.status === 'present').length / recs.length) * 100) : 0 }
      }),
    [mySubjects, myRecords]
  )

  const overallPct = myRecords.length ? Math.round((myRecords.filter((r) => r.status === 'present').length / myRecords.length) * 100) : 0

  const recent = useMemo(
    () =>
      [...myRecords]
        .sort((a, b) => (a.date < b.date ? 1 : -1))
        .slice(0, 6)
        .map((r) => ({ ...r, student: db.students.find((s) => s.id === r.studentId) })),
    [myRecords, db.students]
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${myFaculty.name.replace(/^(Dr\.|Prof\.)\s*/, '')}`}
        subtitle={`${myClasses.length} classes · ${mySubjects.length} subjects assigned this semester`}
        actions={
          <button onClick={() => navigate('/faculty/qr-generate')} className="btn-primary">
            <QrCode size={16} /> Generate QR Attendance
          </button>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard icon={Boxes} label="Assigned Classes" value={myClasses.length} tone="primary" />
        <StatCard icon={BookOpen} label="Assigned Subjects" value={mySubjects.length} tone="violet" />
        <StatCard icon={Users} label="Total Students" value={myStudents.length} tone="teal" />
        <StatCard icon={CalendarClock} label="Today's Sessions" value={db.sessions.filter(s=>s.facultyId===user.id&&s.date===today).length} sub="Sessions today" tone="warning" />
        <StatCard icon={CheckCircle2} label="Today's Present" value={todayRecs.filter((r) => r.status === 'present').length} tone="success" />
        <StatCard icon={XCircle} label="Today's Absent" value={todayRecs.filter((r) => r.status === 'absent').length} tone="danger" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card p-6 lg:col-span-2">
          <h3 className="font-bold text-ink-900">Attendance Trend</h3>
          <p className="text-xs text-ink-400 mb-2">My classes, last 10 working days</p>
          <AttendanceLineChart data={trend} series={[{ key: 'Attendance %', name: 'Attendance %', color: '#3b6bef' }]} />
        </div>
        <div className="card p-6 flex flex-col items-center justify-center">
          <h3 className="font-bold text-ink-900 self-start">Overall Attendance</h3>
          <p className="text-xs text-ink-400 self-start mb-2">Across all my classes</p>
          <PercentageRing value={overallPct} />
          <p className={`text-xs mt-2 font-semibold ${overallPct >= 75 ? 'text-green-600' : 'text-amber-600'}`}>
            {overallPct >= 75 ? 'Healthy attendance rate' : 'Below institutional target'}
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card p-6">
          <h3 className="font-bold text-ink-900 mb-2">Subject-wise Attendance</h3>
          <AttendanceBarChart data={subjectWise} series={[{ key: 'Attendance %', name: 'Attendance %', color: '#0d9488' }]} horizontal height={220} />
        </div>

        <div className="card lg:col-span-2">
          <div className="p-6 pb-2 flex items-center justify-between">
            <h3 className="font-bold text-ink-900">Recent Marked Attendance</h3>
            <button onClick={() => navigate('/faculty/records')} className="text-sm font-semibold text-primary-600 flex items-center gap-1">
              View all <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="divide-y divide-surface-100">
            {recent.map((r) => (
              <div key={r.id} className="flex items-center gap-3 px-6 py-3 hover:bg-surface-50 transition-colors">
                <Avatar name={r.student?.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink-900 truncate">{r.student?.name}</p>
                  <p className="text-xs text-ink-400">{new Date(r.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} · Hour {r.hour}</p>
                </div>
                <StatusBadge status={r.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
