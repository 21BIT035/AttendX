import { useState, useMemo } from 'react'
import { Drawer, Button, Descriptions, Tag, Modal as AntModal } from 'antd'
import { UserPlus, Users, SearchX, Pencil, Trash2, Eye, Phone, Mail, CalendarDays } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { usePageTitle } from '../../context/AuthContext'
import { PageHeader, StatusBadge, Avatar, EmptyState } from '../../components/StatCard'
import { DataTable, SearchFilter } from '../../components/DataTable'
import { FormModal } from '../../components/FormModal'
import { ConfirmationModal } from '../../components/ConfirmationModal'

export default function AdminStudents({facultyMode=false}) {
  usePageTitle('Students')
  const { db, update } = useData()
  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState(null)
  const [classFilter, setClassFilter] = useState(null)
  const [statusFilter, setStatusFilter] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [detail, setDetail] = useState(null)
  const [confirmDel, setConfirmDel] = useState(null)

  const deptOptions = db.departments.map((d) => ({ value: d.id, label: d.name }))
  const classOptions = db.classes.map((c) => ({ value: c.id, label: c.name }))
  const statusOptions = [
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
  ]

  const filtered = useMemo(() => {
    return db.students.filter((s) => {
      if(facultyMode&&!db.classes.some(c=>c.id===s.classId)) return false;
      if (search && ![s.name, s.email, s.studentId, s.rollNumber].some((v) => v?.toLowerCase().includes(search.toLowerCase()))) return false
      if (deptFilter && s.departmentId !== deptFilter) return false
      if (classFilter && s.classId !== classFilter) return false
      if (statusFilter && s.status !== statusFilter) return false
      return true
    })
  }, [db.students, search, deptFilter, classFilter, statusFilter])

  const openAdd = () => { setEditing(null); setFormOpen(true) }
  const openEdit = (stu) => { setEditing(stu); setFormOpen(true) }

  const submit = async (values) => {
    if(db.students.some(s=>s.id!==editing?.id&&(s.studentId===values.studentId||s.email.toLowerCase()===values.email.toLowerCase()))){AntModal.error({title:'Student ID or email already exists'});return}
    if(db.classes.find(c=>c.id===values.classId)?.departmentId!==values.departmentId){AntModal.error({title:'Selected class must belong to the selected department'});return}
    try { await update((d) => {
      if (editing) {
        Object.assign(d.students.find((s) => s.id === editing.id), values)
      } else {
        d.students.unshift({
          id: `stu-${Date.now()}`,
          studentId: values.studentId || `NGP${Date.now().toString().slice(-6)}`,
          rollNumber: values.rollNumber || '—',
          ...(facultyMode?{}:{parentId:null}),
          gender: 'M',
          dob: '2004-01-01',
          address: '',
          ...values,
          status: values.status || 'active',
        })
      }
    }) } catch { return }
    setFormOpen(false)
    AntModal.success({ title: editing ? 'Student updated' : 'Student added', content: `${values.name} has been ${editing ? 'updated' : 'added'} successfully.`, centered: true, okButtonProps: { className: '!rounded-xl' } })
  }

  const remove = async () => {
    const stu = confirmDel
    try { await update((d) => {
      d.students = d.students.filter((s) => s.id !== stu.id)
      d.attendance = d.attendance.filter((r) => r.studentId !== stu.id)
      d.parents.forEach((p) => { p.childrenIds = p.childrenIds.filter((c) => c !== stu.id) })
    }) } catch { return }
    setConfirmDel(null)
    AntModal.success({ title: 'Student deleted', content: `${stu.name} was removed. Existing historical attendance is protected.`, centered: true, okButtonProps: { className: '!rounded-xl' } })
  }

  const columns = [
    {
      title: 'Student',
      key: 'name',
      render: (_, s) => (
        <div className="flex items-center gap-3">
          <Avatar name={s.name} size="sm" />
          <div>
            <p className="font-semibold text-ink-900">{s.name}</p>
            <p className="text-xs text-ink-400">{s.email}</p>
          </div>
        </div>
      ),
    },
    { title: 'Student ID', dataIndex: 'studentId', key: 'studentId', render: (v) => <span className="font-mono text-xs">{v}</span> },
    { title: 'Roll No.', dataIndex: 'rollNumber', key: 'rollNumber' },
    { title: 'Class', key: 'class', render: (_, s) => db.classes.find((c) => c.id === s.classId)?.name || '—' },
    { title: 'Department', key: 'dept', render: (_, s) => <Tag className="!rounded-lg">{db.departments.find((d) => d.id === s.departmentId)?.code}</Tag> },
    { title: 'Status', key: 'status', render: (_, s) => <StatusBadge status={s.status} /> },
    {
      title: 'Actions',
      key: 'actions',
      width: 130,
      render: (_, s) => (
        <div className="flex items-center gap-1">
          <button onClick={() => setDetail(s)} title="View" className="p-2 rounded-lg text-ink-400 hover:text-primary-600 hover:bg-primary-50 transition-colors"><Eye size={16} /></button>
          <button onClick={() => openEdit(s)} title="Edit" className="p-2 rounded-lg text-ink-400 hover:text-primary-600 hover:bg-primary-50 transition-colors"><Pencil size={16} /></button>
          <button onClick={() => setConfirmDel(s)} title="Delete" className="p-2 rounded-lg text-ink-400 hover:text-red-600 hover:bg-red-50 transition-colors"><Trash2 size={16} /></button>
        </div>
      ),
    },
  ]

  const parent = detail ? db.parents.find((p) => p.id === detail.parentId) : null
  const stuRecords = detail ? db.attendance.filter((r) => r.studentId === detail.id) : []
  const stuPct = stuRecords.length ? Math.round((stuRecords.filter((r) => r.status === 'present').length / stuRecords.length) * 100) : 0

  const formFields = [
    { key: 'name', label: 'Full Name' },
    { key: 'email', label: 'Email', type: 'email' },
    { key: 'studentId', label: 'Student ID', placeholder: 'NGPCS25001' },
    { key: 'rollNumber', label: 'Roll Number', placeholder: 'CS2A-01' },
    { key: 'phone', label: 'Phone' },
    { key: 'departmentId', label: 'Department', type: 'select', options: deptOptions },
    { key: 'classId', label: 'Class', type: 'select', options: classOptions },
    { key: 'academicYear', label: 'Academic Year', type: 'select', options: [...new Set(db.classes.map(c=>c.academicYear))].map(v=>({value:v,label:v})) },
    { key: 'status', label: 'Account Status', type: 'select', options: statusOptions, required: false },
    ...(!facultyMode?[
    { key: 'parentName', label: 'Parent Name (contact note)', required: false },
    { key: 'parentPhone', label: 'Parent Phone', required: false }]:[]),
  ]

  return (
    <div>
      <PageHeader
        title="Student Management"
        subtitle={`${db.students.length} enrolled students across ${db.departments.length} departments`}
        actions={
          <Button type="primary" icon={<UserPlus size={16} />} onClick={openAdd} className="!rounded-xl !h-10">
            Add Student
          </Button>
        }
      />

      <div className="card p-4 mb-5">
        <SearchFilter
          search={{ value: search, placeholder: 'Search by name, email, student ID…', onChange: setSearch, onSearch: setSearch }}
          onSearch={setSearch}
          filters={[
            { key: 'dept', value: deptFilter, placeholder: 'Department', onChange: setDeptFilter, options: deptOptions },
            { key: 'cls', value: classFilter, placeholder: 'Class', onChange: setClassFilter, options: classOptions },
            { key: 'status', value: statusFilter, placeholder: 'Status', onChange: setStatusFilter, options: statusOptions },
          ]}
          onClear={() => { setDeptFilter(null); setClassFilter(null); setStatusFilter(null); setSearch('') }}
        />
      </div>

      <div className="card overflow-hidden">
        <DataTable
          columns={columns}
          data={filtered}
          pageSize={10}
          emptyIcon={SearchX}
          emptyTitle="No students match your filters"
          emptyDescription="Try adjusting the search term or clearing filters."
        />
      </div>

      {/* Detail drawer */}
      <Drawer open={!!detail} onClose={() => setDetail(null)} width={480} title={<span className="font-bold">Student Profile</span>}>
        {detail && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <Avatar name={detail.name} size="lg" />
              <div>
                <p className="text-lg font-bold text-ink-900">{detail.name}</p>
                <p className="text-sm text-ink-500">{detail.studentId}</p>
                <div className="mt-1.5"><StatusBadge status={detail.status} /></div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-surface-50 border border-surface-200 p-3">
                <p className="text-xl font-bold text-primary-600">{stuPct}%</p>
                <p className="text-[11px] text-ink-400">Attendance</p>
              </div>
              <div className="rounded-xl bg-surface-50 border border-surface-200 p-3">
                <p className="text-xl font-bold text-green-600">{stuRecords.filter((r) => r.status === 'present').length}</p>
                <p className="text-[11px] text-ink-400">Present</p>
              </div>
              <div className="rounded-xl bg-surface-50 border border-surface-200 p-3">
                <p className="text-xl font-bold text-red-500">{stuRecords.filter((r) => r.status === 'absent').length}</p>
                <p className="text-[11px] text-ink-400">Absent</p>
              </div>
            </div>

            <Descriptions column={1} size="small" bordered className="[&_.ant-descriptions-item-label]:!text-ink-500">
              <Descriptions.Item label="Email"><span className="flex items-center gap-1.5"><Mail size={13} /> {detail.email}</span></Descriptions.Item>
              <Descriptions.Item label="Phone"><span className="flex items-center gap-1.5"><Phone size={13} /> {detail.phone}</span></Descriptions.Item>
              <Descriptions.Item label="Department">{db.departments.find((d) => d.id === detail.departmentId)?.name}</Descriptions.Item>
              <Descriptions.Item label="Class">{db.classes.find((c) => c.id === detail.classId)?.name}</Descriptions.Item>
              <Descriptions.Item label="Academic Year">{detail.academicYear}</Descriptions.Item>
              <Descriptions.Item label="Roll Number">{detail.rollNumber}</Descriptions.Item>
              <Descriptions.Item label="Date of Birth">{detail.dob}</Descriptions.Item>
              <Descriptions.Item label="Address">{detail.address || '—'}</Descriptions.Item>
              <Descriptions.Item label="Parent">
                {parent ? `${parent.name} · ${parent.phone}` : 'Not linked'}
              </Descriptions.Item>
            </Descriptions>

            <div className="flex gap-3">
              <Button block icon={<Pencil size={15} />} className="!rounded-xl" onClick={() => { openEdit(detail); setDetail(null) }}>Edit</Button>
              <Button block danger icon={<Trash2 size={15} />} className="!rounded-xl" onClick={() => { setConfirmDel(detail); setDetail(null) }}>Delete</Button>
            </div>
          </div>
        )}
      </Drawer>

      <FormModal
        open={formOpen}
        title={editing ? 'Edit Student' : 'Add Student'}
        fields={formFields}
        initialValues={editing ? { ...editing } : { academicYear: db.classes[0]?.academicYear||'', status: 'active' }}
        onSubmit={submit}
        onCancel={() => setFormOpen(false)}
      />

      <ConfirmationModal
        open={!!confirmDel}
        title="Delete student?"
        message={`This will permanently remove ${confirmDel?.name} and their attendance records. This action cannot be undone.`}
        confirmLabel="Delete Student"
        onConfirm={remove}
        onCancel={() => setConfirmDel(null)}
      />
    </div>
  )
}
