import { useState, useMemo } from 'react'
import { Button, Tag, Modal as AntModal } from 'antd'
import { Plus, Pencil, Trash2, BookOpen } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { usePageTitle } from '../../context/AuthContext'
import { PageHeader } from '../../components/StatCard'
import { DataTable, SearchFilter } from '../../components/DataTable'
import { FormModal } from '../../components/FormModal'
import { ConfirmationModal } from '../../components/ConfirmationModal'

export default function AdminSubjects() {
  usePageTitle('Subjects')
  const { db, update } = useData()
  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [confirmDel, setConfirmDel] = useState(null)

  const deptOptions = db.departments.map((d) => ({ value: d.id, label: d.name }))
  const facultyOptions = db.faculty.map((f) => ({ value: f.id, label: f.name }))
  const classOptions = db.classes.map((c) => ({ value: c.id, label: c.name }))
  const semesterOptions = [1, 2, 3, 4, 5, 6].map((v) => ({ value: v, label: `Semester ${v}` }))

  const filtered = useMemo(
    () =>
      db.subjects.filter((s) => {
        if (search && ![s.name, s.code].some((v) => v.toLowerCase().includes(search.toLowerCase()))) return false
        if (deptFilter && s.departmentId !== deptFilter) return false
        return true
      }),
    [db.subjects, search, deptFilter]
  )

  const submit = async (values) => {
    try { await update((d) => {
      if (editing) Object.assign(d.subjects.find((x) => x.id === editing.id), values)
      else d.subjects.push({ id: `sub-${Date.now()}`, ...values })
      // keep faculty back-references in sync
      d.faculty.forEach((f) => {
        f.subjectIds = d.subjects.filter((s) => s.facultyId === f.id).map((s) => s.id)
      })
    }) } catch { return }
    setFormOpen(false)
    AntModal.success({ title: editing ? 'Subject updated' : 'Subject created', content: `${values.name} saved.`, centered: true, okButtonProps: { className: '!rounded-xl' } })
  }

  const remove = async () => {
    try { await update((d) => { d.subjects = d.subjects.filter((x) => x.id !== confirmDel.id) }) } catch { return }
    setConfirmDel(null)
    AntModal.success({ title: 'Subject deleted', content: `${confirmDel.name} was removed.`, centered: true, okButtonProps: { className: '!rounded-xl' } })
  }

  const columns = [
    {
      title: 'Subject',
      key: 'name',
      render: (_, s) => (
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center"><BookOpen size={16} /></span>
          <div>
            <p className="font-semibold text-ink-900">{s.name}</p>
            <p className="text-xs text-ink-400 font-mono">{s.code}</p>
          </div>
        </div>
      ),
    },
    { title: 'Department', render: (_, s) => <Tag className="!rounded-lg">{db.departments.find((d) => d.id === s.departmentId)?.code}</Tag> },
    { title: 'Faculty', key: 'fac', render: (_, s) => db.faculty.find((f) => f.id === s.facultyId)?.name || <span className="text-ink-400">Unassigned</span> },
    { title: 'Classes', key: 'cls', render: (_, s) => <span className="text-sm">{(s.classIds || []).map((id) => db.classes.find((c) => c.id === id)?.name).filter(Boolean).join(', ') || '—'}</span> },
    { title: 'Semester', key: 'sem', render: (_, s) => `Semester ${s.semester}` },
    { title: 'Credits', dataIndex: 'credits' },
    {
      title: 'Actions',
      key: 'act',
      width: 100,
      render: (_, s) => (
        <div className="flex gap-1">
          <button onClick={() => { setEditing(s); setFormOpen(true) }} className="p-2 rounded-lg text-ink-400 hover:text-primary-600 hover:bg-primary-50"><Pencil size={16} /></button>
          <button onClick={() => setConfirmDel(s)} className="p-2 rounded-lg text-ink-400 hover:text-red-600 hover:bg-red-50"><Trash2 size={16} /></button>
        </div>
      ),
    },
  ]

  const fields = [
    { key: 'name', label: 'Subject Name', full: true },
    { key: 'code', label: 'Subject Code', placeholder: 'CS101' },
    { key: 'departmentId', label: 'Department', type: 'select', options: deptOptions },
    { key: 'facultyId', label: 'Faculty', type: 'select', options: facultyOptions, required:false, allowClear:true },
    { key: 'semester', label: 'Semester', type: 'select', options: semesterOptions },
    { key: 'credits', label: 'Credits', type: 'number' },
    { key: 'classIds', label: 'Assigned Classes', type: 'select', options: classOptions },
  ]

  // multi-select for classIds handled via custom select
  const fieldsWithMulti = fields.map((f) => (f.key === 'classIds' ? { ...f, type: 'multiselect' } : f))

  return (
    <div>
      <PageHeader
        title="Subject Management"
        subtitle={`${db.subjects.length} subjects in curriculum`}
        actions={
          <Button type="primary" icon={<Plus size={16} />} onClick={() => { setEditing(null); setFormOpen(true) }} className="!rounded-xl !h-10">
            Add Subject
          </Button>
        }
      />

      <div className="card p-4 mb-5">
        <SearchFilter
          search={{ value: search, placeholder: 'Search subjects…' }}
          onSearch={setSearch}
          filters={[{ key: 'dept', value: deptFilter, placeholder: 'Department', onChange: setDeptFilter, options: deptOptions }]}
          onClear={() => { setSearch(''); setDeptFilter(null) }}
        />
      </div>

      <div className="card overflow-hidden">
        <DataTable columns={columns} data={filtered} pageSize={10} emptyTitle="No subjects found" />
      </div>

      <FormModal
        open={formOpen}
        title={editing ? 'Edit Subject' : 'Add Subject'}
        fields={fieldsWithMulti}
        initialValues={editing ? { ...editing } : { credits: 3 }}
        onSubmit={submit}
        onCancel={() => setFormOpen(false)}
      />

      <ConfirmationModal open={!!confirmDel} title="Delete subject?" message={`Remove ${confirmDel?.name} from the curriculum?`} onConfirm={remove} onCancel={() => setConfirmDel(null)} />
    </div>
  )
}
