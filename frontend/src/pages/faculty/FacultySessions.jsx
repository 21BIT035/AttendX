import {useState} from 'react'
import {useNavigate} from 'react-router-dom'
import {useAuth} from '../../context/AuthContext'
import {useData} from '../../context/DataContext'
import {PageHeader,StatusBadge} from '../../components/StatCard'
import {DataTable} from '../../components/DataTable'
import {nameOf} from '../../utils/attendance'
import {sessionStatus,closeSession} from '../../services/attendanceService'
export default function FacultySessions(){const {user}=useAuth(),{db,run}=useData(),navigate=useNavigate();const [q,setQ]=useState('');const rows=db.sessions.filter(s=>s.facultyId===user.id&&`${s.date} ${nameOf(db,'classes',s.classId)} ${nameOf(db,'subjects',s.subjectId)} ${sessionStatus(s)}`.toLowerCase().includes(q.toLowerCase()));return <><PageHeader title="Attendance Sessions" subtitle="Review your QR attendance sessions" actions={<button className="btn-primary" onClick={()=>navigate('/faculty/qr-generate')}>New session</button>}/><div className="card p-5 space-y-4"><input className="input-base max-w-sm" placeholder="Search sessions" value={q} onChange={e=>setQ(e.target.value)}/><DataTable data={rows} columns={[{title:'Date',dataIndex:'date'},{title:'Class',render:(_,s)=>nameOf(db,'classes',s.classId)},{title:'Subject',render:(_,s)=>nameOf(db,'subjects',s.subjectId)},{title:'Status',render:(_,s)=><StatusBadge status={sessionStatus(s)}/>},{title:'Present',render:(_,s)=>`${s.presentCount||0} / ${s.totalStudents}`},{title:'Actions',render:(_,s)=>s.status==='active'?<button className="btn-secondary" onClick={()=>run(()=>closeSession(s.id)).catch(()=>{})}>Close session</button>:<button className="btn-secondary" onClick={()=>navigate('/faculty/records')}>View records</button>}]}/></div></>}
