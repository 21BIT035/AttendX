import { useState, useMemo } from 'react'
import { Drawer, Button, Descriptions, Tag, Select as AntSelect, Modal as AntModal } from 'antd'
import { GraduationCap, Pencil, Trash2, Eye, Plus, BookOpen, Boxes, Award } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { usePageTitle } from '../../context/AuthContext'
import { PageHeader, StatusBadge, Avatar } from '../../components/StatCard'
import { DataTable, SearchFilter } from '../../components/DataTable'
import { FormModal } from '../../components/FormModal'
import { ConfirmationModal } from '../../components/ConfirmationModal'

export default function AdminFaculty() {
  usePageTitle('Faculty')
  const { db, update } = useData()
  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [detail, setDetail] = useState(null)
  const [confirmDel, setConfirmDel] = useState(null)

  const deptOptions = db.departments.map((d) => ({ value: d.id, label: d.name }))
  const classOptions = db.classes.map((c) => ({ value: c.id, label: c.name }))
  const subjectOptions = db.subjects.map((s) => ({ value: s.id, label: `${s.code} — ${s.name}` }))
  const designationOptions = ['Assistant Professor', 'Associate Professor', 'Professor', 'Head of Department'].map((v) => ({ value: v, label: v }))

  const filtered = useMemo(
    () =>
      db.faculty.filter((f) => {
        if (search && ![f.name, f.email, f.employeeId].some((v) => v?.toLowerCase().includes(search.toLowerCase()))) return false
        if (deptFilter && f.departmentId !== deptFilter) return false
        return true
      }),
    [db.faculty, search, deptFilter]
  )

  const submit = async (values) => {
    try { await update((d) => {
      if (editing) {
        Object.assign(d.faculty.find((f) => f.id === editing.id), values)
      } else {
        d.faculty.unshift({
          id: `fac-${Date.now()}`,
          employeeId: values.employeeId || `FAC${Date.now().toString().slice(-4)}`,
          gender: 'M',
          experience: 0,
          joinDate: new Date().toISOString().slice(0, 10),
          classIds: [],
          subjectIds: [],
          ...values,
          status: values.status || 'active',
        })
      }
    }) } catch { return }
    setFormOpen(false)
    AntModal.success({ title: editing ? 'Faculty updated' : 'Faculty added', content: `${values.name} saved successfully.`, centered: true, okButtonProps: { className: '!rounded-xl' } })
  }

  const remove = async () => {
    const f = confirmDel
    try { await update((d) => {
      d.faculty = d.faculty.filter((x) => x.id !== f.id)
      d.subjects.forEach((s) => { if (s.facultyId === f.id) s.facultyId = null })
    }) } catch { return }
    setConfirmDel(null)
    AntModal.success({ title: 'Faculty deleted', content: `${f.name} was removed. Assigned subjects now show as unassigned.`, centered: true, okButtonProps: { className: '!rounded-xl' } })
  }

  const assign = async (facultyId, field, value) => {
    try { await update((d) => {
      const f = d.faculty.find((x) => x.id === facultyId)
      if (field === 'subjects') {d.subjects.forEach(s=>{if(value.includes(s.id))s.facultyId=f.id;else if(s.facultyId===f.id)s.facultyId=null});f.subjectIds=value}
      if (field === 'classes') f.classIds = value
    }) } catch { return }
  }

  const columns = [
    {
      title: 'Faculty',
      key: 'name',
      render: (_, f) => (
        <div className="flex items-center gap-3">
          <Avatar name={f.name} size="sm" />
          <div>
            <p className="font-semibold text-ink-900">{f.name}</p>
            <p className="text-xs text-ink-400">{f.email}</p>
          </div>
        </div>
      ),
    },
    { title: 'Emp. ID', dataIndex: 'employeeId', render: (v) => <span className="font-mono text-xs">{v}</span> },
    { title: 'Designation', dataIndex: 'designation' },
    { title: 'Department', render: (_, f) => <Tag className="!rounded-lg">{db.departments.find((d) => d.id === f.departmentId)?.code}</Tag> },
    { title: 'Subjects', key: 'subs', render: (_, f) => <span className="badge bg-primary-50 text-primary-700">{f.subjectIds?.length || 0}</span> },
    { title: 'Experience', key: 'exp', render: (_, f) => `${f.experience} yrs` },
    { title: 'Status', key: 'status', render: (_, f) => <StatusBadge status={f.status} /> },
    {
      title: 'Actions',
      key: 'act',
      width: 130,
      render: (_, f) => (
        <div className="flex items-center gap-1">
          <button onClick={() => setDetail(f)} className="p-2 rounded-lg text-ink-400 hover:text-primary-600 hover:bg-primary-50 transition-colors"><Eye size={16} /></button>
          <button onClick={() => { setEditing(f); setFormOpen(true) }} className="p-2 rounded-lg text-ink-400 hover:text-primary-600 hover:bg-primary-50 transition-colors"><Pencil size={16} /></button>
          <button onClick={() => setConfirmDel(f)} className="p-2 rounded-lg text-ink-400 hover:text-red-600 hover:bg-red-50 transition-colors"><Trash2 size={16} /></button>
        </div>
      ),
    },
  ]

  const formFields = [
    { key: 'name', label: 'Full Name' },
    { key: 'email', label: 'Email', type: 'email' },
    { key: 'employeeId', label: 'Employee ID', placeholder: 'FAC1024' },
    { key: 'phone', label: 'Phone' },
    { key: 'designation', label: 'Designation', type: 'select', options: designationOptions },
    { key: 'departmentId', label: 'Department', type: 'select', options: deptOptions },
    { key: 'qualification', label: 'Qualification', placeholder: 'Ph.D.' },
    { key: 'experience', label: 'Experience (years)', type: 'number' },
    { key:'status',label:'Account status',type:'select',required:false,options:[{value:'active',label:'Active'},{value:'inactive',label:'Inactive'}] },
  ]

  const currentDetail=detail&&db.faculty.find(f=>f.id===detail.id)
  const detailSubs = detail ? db.subjects.filter((s) => s.facultyId === detail.id) : []
  const detailCls = detail ? db.classes.filter((c) => currentDetail?.classIds?.includes(c.id)) : []

  return (
    <div>
      <PageHeader
        title="Faculty Management"
        subtitle={`${db.faculty.length} faculty members across departments`}
        actions={
          <Button type="primary" icon={<Plus size={16} />} onClick={() => { setEditing(null); setFormOpen(true) }} className="!rounded-xl !h-10">
            Add Faculty
          </Button>
        }
      />

      <div className="card p-4 mb-5">
        <SearchFilter
          search={{ value: search, placeholder: 'Search faculty…' }}
          onSearch={setSearch}
          filters={[{ key: 'dept', value: deptFilter, placeholder: 'Department', onChange: setDeptFilter, options: deptOptions }]}
          onClear={() => { setSearch(''); setDeptFilter(null) }}
        />
      </div>

      <div className="card overflow-hidden">
        <DataTable columns={columns} data={filtered} pageSize={10} emptyTitle="No faculty found" emptyDescription="Adjust your search or filters." />
      </div>

      <Drawer open={!!detail} onClose={() => setDetail(null)} width={480} title={<span className="font-bold">Faculty Profile</span>}>
        {detail && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <Avatar name={detail.name} size="lg" />
              <div>
                <p className="text-lg font-bold text-ink-900">{detail.name}</p>
                <p className="text-sm text-ink-500">{detail.designation} · {detail.employeeId}</p>
                <div className="mt-1.5"><StatusBadge status={detail.status} /></div>
              </div>
            </div>

            <Descriptions column={1} size="small" bordered>
              <Descriptions.Item label="Email">{detail.email}</Descriptions.Item>
              <Descriptions.Item label="Phone">{detail.phone}</Descriptions.Item>
              <Descriptions.Item label="Department">{db.departments.find((d) => d.id === detail.departmentId)?.name}</Descriptions.Item>
              <Descriptions.Item label="Qualification">{detail.qualification}</Descriptions.Item>
              <Descriptions.Item label="Experience">{detail.experience} years</Descriptions.Item>
              <Descriptions.Item label="Joined">{detail.joinDate}</Descriptions.Item>
            </Descriptions>

            <div>
              <p className="text-xs font-semibold text-ink-700 mb-2 flex items-center gap-1.5"><BookOpen size={13} /> Assigned Subjects</p>
              <div className="flex flex-wrap gap-2 mb-4">
                {detailSubs.length ? detailSubs.map((s) => <Tag key={s.id} className="!rounded-lg">{s.code} — {s.name}</Tag>) : <span className="text-sm text-ink-400">None assigned</span>}
              </div>
              <SelectSubjects faculty={detail} onChange={(v) => assign(detail.id, 'subjects', v)} options={subjectOptions} value={currentDetail?.subjectIds || []} />
            </div>

            <div>
              <p className="text-xs font-semibold text-ink-700 mb-2 flex items-center gap-1.5"><Boxes size={13} /> Assigned Classes</p>
              <div className="flex flex-wrap gap-2 mb-4">
                {detailCls.length ? detailCls.map((c) => <Tag key={c.id} className="!rounded-lg">{c.name}</Tag>) : <span className="text-sm text-ink-400">None assigned</span>}
              </div>
              <SelectClasses faculty={detail} onChange={(v) => assign(detail.id, 'classes', v)} options={classOptions} value={currentDetail?.classIds || []} />
            </div>
          </div>
        )}
      </Drawer>

      <FormModal
        open={formOpen}
        title={editing ? 'Edit Faculty' : 'Add Faculty'}
        fields={formFields}
        initialValues={editing ? { ...editing } : {}}
        onSubmit={submit}
        onCancel={() => setFormOpen(false)}
      />

      <ConfirmationModal
        open={!!confirmDel}
        title="Delete faculty member?"
        message={`This will remove ${confirmDel?.name}. Assigned subjects will become unassigned.`}
        confirmLabel="Delete Faculty"
        onConfirm={remove}
        onCancel={() => setConfirmDel(null)}
      />
    </div>
  )
}

function SelectSubjects({ options, value, onChange }) {
  return (
    <AntSelect
      mode="multiple"
      value={value}
      onChange={onChange}
      options={options}
      placeholder="Assign subjects"
      className="w-full"
      size="large"
      maxTagCount={3}
    />
  )
}
function SelectClasses({ options, value, onChange }) {
  return (
    <AntSelect
      mode="multiple"
      value={value}
      onChange={onChange}
      options={options}
      placeholder="Assign classes"
      className="w-full"
      size="large"
      maxTagCount={3}
    />
  )
}
