import { useMemo, useState } from 'react'
import { Button, Select, DatePicker } from 'antd'
import { Download, FileText, BarChart3 } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { usePageTitle, useAuth } from '../../context/AuthContext'
import { PageHeader } from '../../components/StatCard'
import { AttendanceLineChart, AttendanceBarChart, AttendancePieChart, PercentageRing } from '../../components/Charts'
import { downloadCSV } from '../../services/storage'
import {downloadReport} from '../../services/apiConfig';import {message} from 'antd'
import { facultyClasses } from '../../utils/attendance'

const REPORT_TYPES = [
  { value: 'daily', label: 'Daily Report' },
  { value: 'weekly', label: 'Weekly Report' },
  { value: 'monthly', label: 'Monthly Report' },
  { value: 'student', label: 'Student-wise Report' },
  { value: 'faculty', label: 'Faculty-wise Report' },
  { value: 'class', label: 'Class-wise Report' },
  { value: 'subject', label: 'Subject-wise Report' },
  { value: 'department', label: 'Department-wise Report' },
]

export default function AdminReports({facultyOnly=false}) {
  usePageTitle('Reports & Analytics')
  const { db: allDB } = useData()
  const {user}=useAuth()
  const db=useMemo(()=>{if(!facultyOnly)return allDB;const classes=facultyClasses(allDB,user.id);const ids=classes.map(c=>c.id);return {...allDB,classes,students:allDB.students.filter(s=>ids.includes(s.classId)),faculty:allDB.faculty.filter(f=>f.id===user.id),subjects:allDB.subjects.filter(s=>s.classIds.some(id=>ids.includes(id))),departments:allDB.departments.filter(d=>classes.some(c=>c.departmentId===d.id)),attendance:allDB.attendance.filter(r=>ids.includes(r.classId))}},[allDB,facultyOnly,user.id])
  const [from,setFrom]=useState(''),[to,setTo]=useState(''),[search,setSearch]=useState('')
  const [type, setType] = useState('daily')
  const [deptFilter, setDeptFilter] = useState(null)
  const [classFilter, setClassFilter] = useState(null)
  const [subjectFilter, setSubjectFilter] = useState(null)

  const deptOptions = db.departments.map((d) => ({ value: d.id, label: d.name }))
  const classOptions = db.classes.map((c) => ({ value: c.id, label: c.name }))
  const subjectOptions = db.subjects.map((s) => ({ value: s.id, label: `${s.code} — ${s.name}` }))

  const baseRecords = useMemo(() => {
    return db.attendance.filter((r) => {
      if((from&&r.date<from)||(to&&r.date>to))return false
      if(search&&!`${db.students.find(s=>s.id===r.studentId)?.name||''} ${db.subjects.find(s=>s.id===r.subjectId)?.name||''}`.toLowerCase().includes(search.toLowerCase()))return false
      const cls = db.classes.find((c) => c.id === r.classId)
      if (deptFilter && cls?.departmentId !== deptFilter) return false
      if (classFilter && r.classId !== classFilter) return false
      if (subjectFilter && r.subjectId !== subjectFilter) return false
      return true
    })
  }, [db, deptFilter, classFilter, subjectFilter,from,to,search])

  const chartData = useMemo(() => {
    if (['daily', 'weekly', 'monthly'].includes(type)) {
      const groups = {}
      baseRecords.forEach((r) => {
        const d = new Date(r.date)
        const key =
          type === 'daily' ? r.date : type === 'weekly'
            ? `W${Math.ceil(((d - new Date(d.getFullYear(), 0, 1)) / 86400000 + 1) / 7)}`
            : d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })
        groups[key] = groups[key] || { present: 0, total: 0 }
        groups[key].total++
        if (r.status === 'present') groups[key].present++
      })
      const keys = Object.keys(groups).sort()
      const slice = type === 'daily' ? keys : keys
      return slice.map((k) => {
        const g = groups[k]
        return {
          name: type === 'daily' ? new Date(k).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : k,
          'Attendance %': Math.round((g.present / g.total) * 100),
          Present: g.present,
          Absent: g.total - g.present,
        }
      })
    }
    if (type === 'student') {
      return db.students.filter(s=>baseRecords.some(r=>r.studentId===s.id)).map((s) => {
        const recs = baseRecords.filter((r) => r.studentId === s.id)
        return { name: s.name, Present:recs.filter(r=>r.status==='present').length,Absent:recs.filter(r=>r.status==='absent').length,'Attendance %': recs.length ? Math.round((recs.filter((r) => r.status === 'present').length / recs.length) * 100) : 0 }
      })
    }
    if (type === 'faculty') {
      return db.faculty.map((f) => {
        const recs = baseRecords.filter((r) => r.facultyId === f.id)
        return { name: f.name, Present:recs.filter(r=>r.status==='present').length,Absent:recs.filter(r=>r.status==='absent').length,'Attendance %': recs.length ? Math.round((recs.filter((r) => r.status === 'present').length / recs.length) * 100) : 0 }
      })
    }
    if (type === 'class') {
      return db.classes.map((c) => {
        const recs = baseRecords.filter((r) => r.classId === c.id)
        return { name: c.name, Present:recs.filter(r=>r.status==='present').length,Absent:recs.filter(r=>r.status==='absent').length,'Attendance %': recs.length ? Math.round((recs.filter((r) => r.status === 'present').length / recs.length) * 100) : 0 }
      })
    }
    if (type === 'subject') {
      return db.subjects.map((s) => {
        const recs = baseRecords.filter((r) => r.subjectId === s.id)
        return { name: s.code, Present:recs.filter(r=>r.status==='present').length,Absent:recs.filter(r=>r.status==='absent').length,'Attendance %': recs.length ? Math.round((recs.filter((r) => r.status === 'present').length / recs.length) * 100) : 0 }
      })
    }
    return db.departments.map((d) => {
      const clsIds = db.classes.filter((c) => c.departmentId === d.id).map((c) => c.id)
      const recs = baseRecords.filter((r) => clsIds.includes(r.classId))
      return { name: d.code, Present:recs.filter(r=>r.status==='present').length,Absent:recs.filter(r=>r.status==='absent').length,'Attendance %': recs.length ? Math.round((recs.filter((r) => r.status === 'present').length / recs.length) * 100) : 0 }
    })
  }, [db, baseRecords, type])

  const distribution = useMemo(() => {
    const buckets = [
      { name: 'Excellent (90-100%)', min: 90, max: 101, color: '#16a34a' },
      { name: 'Good (75-89%)', min: 75, max: 90, color: '#3b6bef' },
      { name: 'Average (60-74%)', min: 60, max: 75, color: '#d97706' },
      { name: 'At Risk (<60%)', min: -1, max: 60, color: '#dc2626' },
    ]
    return buckets.map((b) => ({ name: b.name, value: chartData.filter((d) => d['Attendance %'] >= b.min && d['Attendance %'] < b.max).length }))
  }, [chartData])

  const overall = useMemo(() => {
    const present = baseRecords.filter((r) => r.status === 'present').length
    return baseRecords.length ? Math.round((present / baseRecords.length) * 100) : 0
  }, [baseRecords])

  const filters={type,from,to,search,departmentId:deptFilter,classId:classFilter,subjectId:subjectFilter};
  const exportCSV=()=>downloadReport('csv',filters).catch(e=>message.error(e.message));
  const downloadPDF=()=>downloadReport('pdf',filters).catch(e=>message.error(e.message));

  return (
    <div>
      <PageHeader
        title="Reports & Analytics"
        subtitle="Attendance insights across every dimension of the institution"
        actions={
          <>
            <Button icon={<FileText size={16} />} onClick={downloadPDF} className="!rounded-xl !h-10">Download PDF</Button>
            <Button type="primary" icon={<Download size={16} />} onClick={exportCSV} className="!rounded-xl !h-10">Export CSV</Button><Button onClick={()=>downloadReport('xlsx',filters).catch(e=>message.error(e.message))}>Excel</Button>
          </>
        }
      />

      {/* Filters */}
      <div className="card p-4 mb-6 flex flex-col lg:flex-row gap-3 lg:items-center">
        <Select value={type} onChange={setType} options={REPORT_TYPES} size="large" style={{ minWidth: 200 }} />
        <Select value={deptFilter} onChange={setDeptFilter} allowClear placeholder="All Departments" options={deptOptions} size="large" style={{ minWidth: 180 }} />
        <Select value={classFilter} onChange={setClassFilter} allowClear placeholder="All Classes" options={classOptions} size="large" style={{ minWidth: 160 }} />
        <Select value={subjectFilter} onChange={setSubjectFilter} allowClear placeholder="All Subjects" options={subjectOptions} size="large" style={{ minWidth: 200 }} />
        <div className="lg:ml-auto text-sm text-ink-500">
          <span className="font-semibold text-ink-900">{baseRecords.length.toLocaleString('en-IN')}</span> records in scope
        </div>
      </div>

      <div className="card p-4 mb-6 flex flex-wrap gap-3"><label>From<input type="date" className="input-base" value={from} onChange={e=>setFrom(e.target.value)}/></label><label>To<input type="date" className="input-base" value={to} onChange={e=>setTo(e.target.value)}/></label><label>Search<input className="input-base" placeholder="Student or subject" value={search} onChange={e=>setSearch(e.target.value)}/></label></div>
      {/* Summary */}
      <div className="grid lg:grid-cols-4 gap-6 mb-6">
        <div className="card p-6 flex items-center justify-center">
          <PercentageRing value={overall} label="Overall" />
        </div>
        <div className="card p-6 lg:col-span-1">
          <h3 className="font-bold text-ink-900 mb-3 flex items-center gap-2 text-sm"><BarChart3 size={15} className="text-primary-600" /> Distribution</h3>
          <div className="space-y-3">
            {distribution.map((d, i) => (
              <div key={d.name} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-ink-500">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: ['#16a34a', '#3b6bef', '#d97706', '#dc2626'][i] }} />
                  {d.name}
                </span>
                <span className="font-semibold text-ink-900">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-6 lg:col-span-2">
          <h3 className="font-bold text-ink-900 mb-2">{REPORT_TYPES.find((t) => t.value === type)?.label}</h3>
          <p className="text-xs text-ink-400 mb-2">Attendance percentage comparison</p>
          <AttendanceBarChart
            data={chartData}
            series={[{ key: 'Attendance %', name: 'Attendance %', color: '#3b6bef' }]}
            horizontal={type === 'class' || type === 'faculty'}
            height={Math.max(240, Math.min(chartData.length * 36, 420))}
          />
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="font-bold text-ink-900 mb-2">Trend</h3>
          <AttendanceLineChart data={chartData} series={[{ key: 'Attendance %', name: 'Attendance %', color: '#0d9488' }]} />
        </div>
        <div className="card p-6">
          <h3 className="font-bold text-ink-900 mb-2">Present vs Absent</h3>
          <AttendanceBarChart
            data={chartData}
            series={[
              { key: 'Present', name: 'Present', color: '#16a34a' },
              { key: 'Absent', name: 'Absent', color: '#dc2626' },
            ]}
          />
        </div>
      </div>
    </div>
  )
}
