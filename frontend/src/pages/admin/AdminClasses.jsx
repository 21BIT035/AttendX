import { useState, useMemo } from 'react'
import { Button, Tag, Modal as AntModal } from 'antd'
import { Plus, Pencil, Trash2, Boxes, SearchX } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { usePageTitle } from '../../context/AuthContext'
import { PageHeader, Avatar } from '../../components/StatCard'
import { DataTable, SearchFilter } from '../../components/DataTable'
import { FormModal } from '../../components/FormModal'
import { ConfirmationModal } from '../../components/ConfirmationModal'

export default function AdminClasses() {
  usePageTitle('Classes')
  const { db, update } = useData()
  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [confirmDel, setConfirmDel] = useState(null)

  const deptOptions = db.departments.map((d) => ({ value: d.id, label: d.name }))
  const facultyOptions = db.faculty.map((f) => ({ value: f.id, label: f.name }))
  const semesterOptions = [1, 2, 3, 4, 5, 6].map((v) => ({ value: v, label: `Semester ${v}` }))

  const filtered = useMemo(
    () =>
      db.classes.filter((c) => {
        if (search && !c.name.toLowerCase().includes(search.toLowerCase())) return false
        if (deptFilter && c.departmentId !== deptFilter) return false
        return true
      }),
    [db.classes, search, deptFilter]
  )

  const submit = async (values) => {
    try { await update((d) => {
      if (editing) Object.assign(d.classes.find((x) => x.id === editing.id), values)
      else d.classes.push({ id: `cls-${Date.now()}`, ...values })
    }) } catch { return }
    setFormOpen(false)
    AntModal.success({ title: editing ? 'Class updated' : 'Class created', content: `${values.name} saved.`, centered: true, okButtonProps: { className: '!rounded-xl' } })
  }

  const remove = async () => {
    try { await update((d) => { d.classes = d.classes.filter((x) => x.id !== confirmDel.id) }) } catch { return }
    setConfirmDel(null)
    AntModal.success({ title: 'Class deleted', content: `${confirmDel.name} was removed.`, centered: true, okButtonProps: { className: '!rounded-xl' } })
  }

  const columns = [
    {
      title: 'Class',
      key: 'name',
      render: (_, c) => (
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center font-bold text-xs">{c.name.split(' ')[0]}</span>
          <div>
            <p className="font-semibold text-ink-900">{c.name}</p>
            <p className="text-xs text-ink-400">Room {c.room}</p>
          </div>
        </div>
      ),
    },
    { title: 'Department', render: (_, c) => <Tag className="!rounded-lg">{db.departments.find((d) => d.id === c.departmentId)?.code}</Tag> },
    { title: 'Semester', key: 'sem', render: (_, c) => `Semester ${c.semester}` },
    { title: 'Academic Year', dataIndex: 'academicYear' },
    { title: 'Class Teacher', key: 'teacher', render: (_, c) => db.faculty.find((f) => f.id === c.classTeacherId)?.name || '—' },
    {
      title: 'Students',
      key: 'count',
      render: (_, c) => <span className="badge bg-primary-50 text-primary-700">{db.students.filter((s) => s.classId === c.id).length}</span>,
    },
    {
      title: 'Actions',
      key: 'act',
      width: 100,
      render: (_, c) => (
        <div className="flex gap-1">
          <button onClick={() => { setEditing(c); setFormOpen(true) }} className="p-2 rounded-lg text-ink-400 hover:text-primary-600 hover:bg-primary-50"><Pencil size={16} /></button>
          <button onClick={() => setConfirmDel(c)} className="p-2 rounded-lg text-ink-400 hover:text-red-600 hover:bg-red-50"><Trash2 size={16} /></button>
        </div>
      ),
    },
  ]

  const fields = [
    { key: 'name', label: 'Class Name', placeholder: 'CS 2A' },
    { key: 'departmentId', label: 'Department', type: 'select', options: deptOptions },
    { key: 'semester', label: 'Semester', type: 'select', options: semesterOptions },
    { key: 'section', label: 'Section', placeholder: 'A' },
    { key: 'academicYear', label: 'Academic Year', placeholder:'2026-2027' },
    { key: 'classTeacherId', label: 'Class Teacher', type: 'select', options: facultyOptions, required:false, allowClear:true },
    { key: 'room', label: 'Room', placeholder: 'CS-201', required: false },
  ]

  return (
    <div>
      <PageHeader
        title="Class Management"
        subtitle={`${db.classes.length} classes across ${db.departments.length} departments`}
        actions={
          <Button type="primary" icon={<Plus size={16} />} onClick={() => { setEditing(null); setFormOpen(true) }} className="!rounded-xl !h-10">
            Add Class
          </Button>
        }
      />

      <div className="card p-4 mb-5">
        <SearchFilter
          search={{ value: search, placeholder: 'Search classes…' }}
          onSearch={setSearch}
          filters={[{ key: 'dept', value: deptFilter, placeholder: 'Department', onChange: setDeptFilter, options: deptOptions }]}
          onClear={() => { setSearch(''); setDeptFilter(null) }}
        />
      </div>

      <div className="card overflow-hidden">
        <DataTable columns={columns} data={filtered} pageSize={10} emptyIcon={SearchX} emptyTitle="No classes found" />
      </div>

      <FormModal
        open={formOpen}
        title={editing ? 'Edit Class' : 'Add Class'}
        fields={fields}
        initialValues={editing ? { ...editing } : { academicYear: `${new Date().getFullYear()}-${new Date().getFullYear()+1}` }}
        onSubmit={submit}
        onCancel={() => setFormOpen(false)}
      />

      <ConfirmationModal open={!!confirmDel} title="Delete class?" message={`Remove ${confirmDel?.name}? Enrolled students will need reassignment.`} onConfirm={remove} onCancel={() => setConfirmDel(null)} />
    </div>
  )
}
