import { useState, useMemo } from 'react'
import { Drawer, Button, Tag, Modal as AntModal } from 'antd'
import { Plus, Pencil, Trash2, Eye, UserCircle2, Link2 } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { usePageTitle } from '../../context/AuthContext'
import { PageHeader, StatusBadge, Avatar } from '../../components/StatCard'
import { DataTable, SearchFilter } from '../../components/DataTable'
import { FormModal } from '../../components/FormModal'
import { ConfirmationModal } from '../../components/ConfirmationModal'

export default function AdminParents() {
  usePageTitle('Parent Management')
  const { db, update } = useData()
  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [detail, setDetail] = useState(null)
  const [confirmDel, setConfirmDel] = useState(null)

  const studentOptions = db.students.filter(s=>!s.parentId||s.parentId===editing?.id).map((s) => ({ value: s.id, label: `${s.studentId} · ${s.name} (${s.rollNumber})` }))
  const occupationOptions = ['Business', 'Teacher', 'Engineer', 'Farmer', 'Government Service', 'Nurse', 'Accountant', 'Other'].map((v) => ({ value: v, label: v }))

  const filtered = useMemo(
    () =>
      db.parents.filter((p) => {
        if (search && ![p.name, p.email, p.phone].some((v) => v?.toLowerCase().includes(search.toLowerCase()))) return false
        return true
      }),
    [db.parents, search]
  )

  const submit = async (values) => {
    try { await update((d) => {
      const children = [values.childId]; const {childId,...parentValues}=values
      if (editing) {
        const p = d.parents.find((x) => x.id === editing.id)
        Object.assign(p, parentValues)
        p.childrenIds = children
        d.students.forEach((s) => {
          if (children.includes(s.id)) s.parentId = p.id
          else if (s.parentId === p.id) s.parentId = null
        })
      } else {
        const id = `par-${Date.now()}`
        d.parents.push({ id, ...parentValues, childrenIds: children, status: values.status||'active' })
        d.students.forEach((s) => { if (children.includes(s.id)) s.parentId = id })
      }
    }) } catch { return }
    setFormOpen(false)
    AntModal.success({ title: editing ? 'Parent updated' : 'Parent added', content: `${values.name} saved.`, centered: true, okButtonProps: { className: '!rounded-xl' } })
  }

  const remove = async () => {
    try { await update((d) => {
      d.parents = d.parents.filter((x) => x.id !== confirmDel.id)
      d.students.forEach((s) => { if (s.parentId === confirmDel.id) s.parentId = null })
    }) } catch { return }
    setConfirmDel(null)
    AntModal.success({ title: 'Parent deleted', content: `${confirmDel.name} was removed. Linked students now show "Not linked".`, centered: true, okButtonProps: { className: '!rounded-xl' } })
  }

  const columns = [
    {
      title: 'Parent',
      key: 'name',
      render: (_, p) => (
        <div className="flex items-center gap-3">
          <Avatar name={p.name} size="sm" />
          <div>
            <p className="font-semibold text-ink-900">{p.name}</p>
            <p className="text-xs text-ink-400">{p.email}</p>
          </div>
        </div>
      ),
    },
    { title: 'Phone', dataIndex: 'phone' },
    { title: 'Occupation', dataIndex: 'occupation' },
    {
      title: 'Linked Student',
      key: 'children',
      render: (_, p) => <span className="badge bg-primary-50 text-primary-700">{p.childrenIds?.length || 0}</span>,
    },
    { title: 'Status', key: 'status', render: (_, p) => <StatusBadge status={p.status} /> },
    {
      title: 'Actions',
      key: 'act',
      width: 130,
      render: (_, p) => (
        <div className="flex gap-1">
          <button onClick={() => setDetail(p)} className="p-2 rounded-lg text-ink-400 hover:text-primary-600 hover:bg-primary-50"><Eye size={16} /></button>
          <button onClick={() => { setEditing(p); setFormOpen(true) }} className="p-2 rounded-lg text-ink-400 hover:text-primary-600 hover:bg-primary-50"><Pencil size={16} /></button>
          <button onClick={() => setConfirmDel(p)} className="p-2 rounded-lg text-ink-400 hover:text-red-600 hover:bg-red-50"><Trash2 size={16} /></button>
        </div>
      ),
    },
  ]

  const fields = [
    { key: 'name', label: 'Parent Name' },
    { key: 'email', label: 'Email', type: 'email' },
    { key: 'phone', label: 'Phone' },
    { key: 'occupation', label: 'Occupation', type: 'select', options: occupationOptions, required:false },
    { key: 'address', label: 'Address', type: 'textarea', full: true, required: false },
    { key: 'status', label: 'Account status', type: 'select', options:[{value:'active',label:'Active'},{value:'inactive',label:'Inactive'}],required:false },
    { key: 'childId', label: 'Linked Student ID', type: 'select', options: studentOptions, full: true },
  ]

  return (
    <div>
      <PageHeader
        title="Parent Management"
        subtitle={`${db.parents.length} parent accounts`}
        actions={
          <Button type="primary" icon={<Plus size={16} />} onClick={() => { setEditing(null); setFormOpen(true) }} className="!rounded-xl !h-10">
            Add Parent
          </Button>
        }
      />

      <div className="card p-4 mb-5">
        <SearchFilter search={{ value: search, placeholder: 'Search parents…' }} onSearch={setSearch} onClear={() => setSearch('')} />
      </div>

      <div className="card overflow-hidden">
        <DataTable columns={columns} data={filtered} pageSize={10} emptyTitle="No parents found" />
      </div>

      <ParentDrawer detail={detail&&db.parents.find(p=>p.id===detail.id)} onClose={() => setDetail(null)} db={db} onEdit={(p) => { setEditing(p); setDetail(null); setFormOpen(true) }} />

      <FormModal
        open={formOpen}
        title={editing ? 'Edit Parent' : 'Add Parent'}
        fields={fields}
        initialValues={editing ? { ...editing, childId: editing.childrenIds?.length===1?editing.childrenIds[0]:undefined } : {}}
        onSubmit={submit}
        onCancel={() => setFormOpen(false)}
      />

      <ConfirmationModal open={!!confirmDel} title="Delete parent account?" message={`Remove ${confirmDel?.name}? Linked students will be unlinked.`} onConfirm={remove} onCancel={() => setConfirmDel(null)} />
    </div>
  )
}

function ParentDrawer({ detail, onClose, db, onEdit }) {
  if (!detail) return null
  const children = (detail.childrenIds || []).map((id) => db.students.find((s) => s.id === id)).filter(Boolean)

  const pctFor = (stu) => {
    const recs = db.attendance.filter((r) => r.studentId === stu.id)
    return recs.length ? Math.round((recs.filter((r) => r.status === 'present').length / recs.length) * 100) : 0
  }

  return (
    <Drawer open={!!detail} onClose={onClose} width={480} title={<span className="font-bold">Parent Profile</span>}>
      <div className="space-y-5">
        <div className="flex items-center gap-4">
          <Avatar name={detail.name} size="lg" />
          <div>
            <p className="text-lg font-bold text-ink-900">{detail.name}</p>
            <p className="text-sm text-ink-500">{detail.occupation}</p>
          </div>
        </div>
        <div className="rounded-xl border border-surface-200 p-3 text-sm text-ink-500 space-y-1">
          <p>{detail.email}</p>
          <p>{detail.phone}</p>
          <p>{detail.address}</p>
        </div>

        <div>
          <p className="text-xs font-semibold text-ink-700 mb-2 flex items-center gap-1.5"><Link2 size={13} /> Linked Student</p>
          <div className="space-y-2 mb-3">
            {children.map((c) => (
              <div key={c.id} className="flex items-center gap-3 rounded-xl border border-surface-200 p-3">
                <Avatar name={c.name} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-ink-900 truncate">{c.name}</p>
                  <p className="text-xs text-ink-400">{db.classes.find((cl) => cl.id === c.classId)?.name} · {pctFor(c)}% attendance</p>
                </div>
                
              </div>
            ))}
            {!children.length && <p className="text-sm text-ink-400">No children linked yet.</p>}
          </div>

        </div>

        <Button block icon={<Pencil size={15} />} className="!rounded-xl" onClick={() => onEdit(detail)}>Edit Parent</Button>
      </div>
    </Drawer>
  )
}
