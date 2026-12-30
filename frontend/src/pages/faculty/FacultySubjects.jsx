import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { BookOpen, Clock, Users, QrCode } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { usePageTitle, useAuth } from '../../context/AuthContext'
import { PageHeader } from '../../components/StatCard'

export default function FacultySubjects() {
  usePageTitle('My Subjects')
  const { db } = useData()
  const navigate = useNavigate()
  const {user}=useAuth()
  const myFaculty = db.faculty.find(f=>f.id===user.id)||{id:user.id,classIds:[],name:user.name}

  const mySubjects = useMemo(() => db.subjects.filter((s) => s.facultyId === myFaculty.id), [db, myFaculty])

  return (
    <div>
      <PageHeader title="My Subjects" subtitle={`${mySubjects.length} subjects assigned to you`} />
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {mySubjects.map((s) => {
          const dept = db.departments.find((d) => d.id === s.departmentId)
          const classes = db.classes.filter((c) => s.classIds?.includes(c.id))
          const recs = db.attendance.filter((r) => r.subjectId === s.id)
          const pct = recs.length ? Math.round((recs.filter((r) => r.status === 'present').length / recs.length) * 100) : 0
          return (
            <div key={s.id} className="card p-6 hover:shadow-card transition-all">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-400 to-violet-600 flex items-center justify-center shrink-0 shadow-sm">
                  <BookOpen size={20} className="text-white" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-ink-900 truncate">{s.name}</h3>
                  <p className="text-xs text-ink-400 font-mono">{s.code} · Sem {s.semester} · {dept?.code}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mt-4">
                <span className="badge bg-surface-100 text-ink-500"><Users size={11} /> {classes.map((c) => c.name).join(', ')}</span>
                <span className="badge bg-surface-100 text-ink-500"><Clock size={11} /> {s.hoursPerWeek} hrs/week</span>
              </div>

              <div className="flex items-center justify-between mt-5">
                <div>
                  <p className={`text-lg font-bold ${pct >= 75 ? 'text-green-600' : 'text-amber-600'}`}>{pct}%</p>
                  <p className="text-[11px] text-ink-400">class attendance</p>
                </div>
                <button onClick={() => navigate('/faculty/qr-generate')} className="btn-secondary !py-2 !px-3.5 !text-xs">
                  <QrCode size={14} /> Start QR Session
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
