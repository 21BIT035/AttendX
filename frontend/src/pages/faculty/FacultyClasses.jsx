import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Users, BookOpen } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { usePageTitle, useAuth } from '../../context/AuthContext'
import { PageHeader, StatusBadge } from '../../components/StatCard'

export default function FacultyClasses() {
  usePageTitle('My Classes')
  const { db } = useData()
  const navigate = useNavigate()
  const {user}=useAuth()
  const myFaculty = db.faculty.find(f=>f.id===user.id)||{id:user.id,classIds:[],name:user.name}

  const myClasses = useMemo(
    () => db.classes.filter((c) => myFaculty.classIds?.includes(c.id) || c.classTeacherId === myFaculty.id || db.subjects.some(s=>s.facultyId===myFaculty.id&&s.classIds?.includes(c.id))),
    [db, myFaculty]
  )

  return (
    <div>
      <PageHeader title="My Classes" subtitle="Classes assigned to you this semester" />
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {myClasses.map((c) => {
          const dept = db.departments.find((d) => d.id === c.departmentId)
          const students = db.students.filter((s) => s.classId === c.id)
          const subs = db.subjects.filter((s) => s.facultyId === myFaculty.id && s.classIds?.includes(c.id))
          const recs = db.attendance.filter((r) => r.classId === c.id)
          const pct = recs.length ? Math.round((recs.filter((r) => r.status === 'present').length / recs.length) * 100) : 0
          return (
            <div key={c.id} className="card p-6 hover:shadow-card transition-all group">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-ink-900 text-lg">{c.name}</h3>
                  <p className="text-xs text-ink-400 mt-0.5">{dept?.name} · Semester {c.semester}</p>
                </div>
                <StatusBadge status={pct >= 75 ? 'active' : 'warning'} />
              </div>

              <div className="grid grid-cols-2 gap-3 mt-5">
                <div className="rounded-xl bg-surface-50 border border-surface-200 p-3 text-center">
                  <p className="text-xl font-bold text-primary-600 flex items-center justify-center gap-1"><Users size={15} /> {students.length}</p>
                  <p className="text-[11px] text-ink-400 mt-0.5">Students</p>
                </div>
                <div className="rounded-xl bg-surface-50 border border-surface-200 p-3 text-center">
                  <p className={`text-xl font-bold ${pct >= 75 ? 'text-green-600' : 'text-amber-600'}`}>{pct}%</p>
                  <p className="text-[11px] text-ink-400 mt-0.5">Attendance</p>
                </div>
              </div>

              <div className="mt-4">
                <p className="text-xs font-semibold text-ink-700 mb-2 flex items-center gap-1.5"><BookOpen size={12} /> Assigned Subjects</p>
                <div className="flex flex-wrap gap-1.5">
                  {subs.length ? subs.map((s) => <span key={s.id} className="badge bg-violet-50 text-violet-700">{s.code}</span>) : <span className="text-xs text-ink-400">None</span>}
                </div>
              </div>

              <button onClick={() => navigate('/faculty/students')} className="mt-5 w-full flex items-center justify-center gap-2 rounded-xl border border-surface-200 py-2.5 text-sm font-semibold text-ink-700 hover:border-primary-300 hover:text-primary-600 transition-all group-hover:border-primary-300">
                View Class Details <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
