import {useAuth} from '../../context/AuthContext'
import {useData} from '../../context/DataContext'
import {PageHeader} from '../../components/StatCard'
import {facultyRecords} from '../../utils/attendance'
import Records from '../shared/Records'
export default function FacultyRecords(){const {user}=useAuth(),{db,update}=useData();return <><PageHeader title="Attendance Records" subtitle="Review and correct attendance for assigned classes"/><Records db={db} rows={facultyRecords(db,user.id)} update={update} editable/></>}
