import { useState } from 'react'
import { Button, Modal as AntModal } from 'antd'
import { Building2, Plus, Pencil, Trash2, Users } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { usePageTitle } from '../../context/AuthContext'
import { PageHeader } from '../../components/StatCard'
import { FormModal } from '../../components/FormModal'
import { ConfirmationModal } from '../../components/ConfirmationModal'

export default function AdminDepartments() {
  usePageTitle('Departments')
  const { db, update } = useData()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [confirmDel, setConfirmDel] = useState(null)

  const facultyOptions = db.faculty.map((f) => ({ value: f.name, label: f.name }))

  const studentCount = (deptId) => db.students.filter((s) => s.departmentId === deptId).length
  const classCount = (deptId) => db.classes.filter((c) => c.departmentId === deptId).length

  const submit = async (values) => {
    try { await update((d) => {
      if (editing) Object.assign(d.departments.find((x) => x.id === editing.id), values)
      else d.departments.push({ id: `dept-${Date.now()}`, ...values })
    }) } catch { return }
    setFormOpen(false)
    AntModal.success({ title: editing ? 'Department updated' : 'Department created', content: `${values.name} saved.`, centered: true, okButtonProps: { className: '!rounded-xl' } })
  }

  const remove = async () => {
    const dept = confirmDel
    try { await update((d) => {
      d.departments = d.departments.filter((x) => x.id !== dept.id)
    }) } catch { return }
    setConfirmDel(null)
    AntModal.success({ title: 'Department deleted', content: `${dept.name} was removed.`, centered: true, okButtonProps: { className: '!rounded-xl' } })
  }

  const fields = [
    { key: 'name', label: 'Department Name', full: true },
    { key: 'code', label: 'Department Code', placeholder: 'CS' },
    { key: 'hod', label: 'Head of Department', type: 'select', options: facultyOptions, required: false, allowClear:true },
    { key: 'email', label: 'Contact Email', type: 'email', required: false },
  ]

  return (
    <div>
      <PageHeader
        title="Department Management"
        subtitle={`${db.departments.length} departments`}
        actions={
          <Button type="primary" icon={<Plus size={16} />} onClick={() => { setEditing(null); setFormOpen(true) }} className="!rounded-xl !h-10">
            Add Department
          </Button>
        }
      />

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {db.departments.map((d) => (
          <div key={d.id} className="card p-6 group hover:shadow-card transition-all">
            <div className="flex items-start justify-between">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-sm">
                <Building2 size={22} className="text-white" />
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => { setEditing(d); setFormOpen(true) }} className="p-2 rounded-lg text-ink-400 hover:text-primary-600 hover:bg-primary-50"><Pencil size={15} /></button>
                <button onClick={() => setConfirmDel(d)} className="p-2 rounded-lg text-ink-400 hover:text-red-600 hover:bg-red-50"><Trash2 size={15} /></button>
              </div>
            </div>
            <h3 className="font-bold text-ink-900 mt-4">{d.name}</h3>
            <p className="text-xs text-ink-400 mt-0.5">HOD: {d.hod}</p>
            <div className="flex gap-2 mt-4">
              <span className="badge bg-primary-50 text-primary-700">{d.code}</span>
              <span className="badge bg-surface-100 text-ink-500"><Users size={11} /> {studentCount(d.id)} students</span>
              <span className="badge bg-surface-100 text-ink-500">{classCount(d.id)} classes</span>
            </div>
          </div>
        ))}
      </div>

      <FormModal
        open={formOpen}
        title={editing ? 'Edit Department' : 'Add Department'}
        fields={fields}
        initialValues={editing ? { ...editing } : {}}
        onSubmit={submit}
        onCancel={() => setFormOpen(false)}
      />

      <ConfirmationModal
        open={!!confirmDel}
        title="Delete department?"
        message={`Remove ${confirmDel?.name}? Students and classes in it will need to be reassigned.`}
        onConfirm={remove}
        onCancel={() => setConfirmDel(null)}
      />
    </div>
  )
}
