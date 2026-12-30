import { useState, useMemo } from 'react'
import { Button, Tag, Modal as AntModal, Select } from 'antd'
import { Download, SearchX, Pencil, Eye, ClipboardList } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { usePageTitle } from '../../context/AuthContext'
import { PageHeader, StatusBadge, Avatar } from '../../components/StatCard'
import { DataTable, SearchFilter } from '../../components/DataTable'
import { ConfirmationModal } from '../../components/ConfirmationModal'
import { downloadCSV, formatDate } from '../../services/storage'

export default function AdminAttendance() {
  usePageTitle('Attendance Records')
  const { db, update } = useData()
  const [search, setSearch] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [classFilter, setClassFilter] = useState(null)
  const [statusFilter, setStatusFilter] = useState(null)
  const [editing, setEditing] = useState(null)
  const [detail, setDetail] = useState(null)
  const [confirmSave, setConfirmSave] = useState(null)

  const classOptions = db.classes.map((c) => ({ value: c.id, label: c.name }))
  const statusOptions = [
    { value: 'present', label: 'Present' },
    { value: 'absent', label: 'Absent' },
  ]

  const dates = useMemo(() => [...new Set(db.attendance.map((r) => r.date))].sort().reverse(), [db.attendance])

  const filtered = useMemo(() => {
    return [...db.attendance]
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .filter((r) => {
        const stu = db.students.find((s) => s.id === r.studentId)
        if (search && !stu?.name?.toLowerCase().includes(search.toLowerCase())) return false
        if (dateFilter && r.date !== dateFilter) return false
        if (classFilter && r.classId !== classFilter) return false
        if (statusFilter && r.status !== statusFilter) return false
        return true
      })
      .map((r) => ({
        ...r,
        student: db.students.find((s) => s.id === r.studentId),
        cls: db.classes.find((c) => c.id === r.classId),
        sub: db.subjects.find((s) => s.id === r.subjectId),
      }))
  }, [db, search, dateFilter, classFilter, statusFilter])

  const saveEdit = async () => {
    try { await update((d) => {
      const rec = d.attendance.find((r) => r.id === editing.id)
      rec.status = editing.status
      rec.method = 'manual'
    }) } catch { return }
    setEditing(null)
    setConfirmSave(false)
    AntModal.success({ title: 'Attendance updated', content: 'The record has been marked as manually edited.', centered: true, okButtonProps: { className: '!rounded-xl' } })
  }

  const columns = [
    {
      title: 'Student',
      key: 'stu',
      render: (_, r) => (
        <div className="flex items-center gap-3">
          <Avatar name={r.student?.name || '?'} size="sm" />
          <div>
            <p className="font-semibold text-ink-900">{r.student?.name}</p>
            <p className="text-xs text-ink-400">{r.student?.rollNumber}</p>
          </div>
        </div>
      ),
    },
    { title: 'Class', key: 'cls', render: (_, r) => <Tag className="!rounded-lg">{r.cls?.name}</Tag> },
    { title: 'Subject', key: 'sub', render: (_, r) => r.sub?.code || '—' },
    { title: 'Date', key: 'date', render: (_, r) => formatDate(r.date) },
    { title: 'Hour', dataIndex: 'hour', render: (v) => `Hour ${v}` },
    { title: 'Method', key: 'method', render: (_, r) => <span className={`badge ${r.method === 'qr' ? 'bg-primary-50 text-primary-700' : 'bg-amber-50 text-amber-700'}`}>{r.method === 'qr' ? 'QR Scan' : 'Manual'}</span> },
    { title: 'Status', key: 'status', render: (_, r) => <StatusBadge status={r.status} /> },
    {
      title: 'Actions',
      key: 'act',
      width: 100,
      render: (_, r) => (
        <div className="flex gap-1">
          <button onClick={() => setDetail(r)} className="p-2 rounded-lg text-ink-400 hover:text-primary-600 hover:bg-primary-50"><Eye size={16} /></button>
          <button onClick={() => setEditing({ ...r })} className="p-2 rounded-lg text-ink-400 hover:text-primary-600 hover:bg-primary-50"><Pencil size={16} /></button>
        </div>
      ),
    },
  ]

  const exportCSV = () => {
    downloadCSV(
      'attendx-attendance-records.csv',
      filtered.slice(0, 1000),
      [
        { label: 'Student', key: (r) => r.student?.name },
        { label: 'Roll Number', key: (r) => r.student?.rollNumber },
        { label: 'Class', key: (r) => r.cls?.name },
        { label: 'Subject', key: (r) => r.sub?.name },
        { label: 'Date', key: 'date' },
        { label: 'Hour', key: 'hour' },
        { label: 'Method', key: 'method' },
        { label: 'Status', key: 'status' },
      ]
    )
  }

  return (
    <div>
      <PageHeader
        title="Attendance Records"
        subtitle={`${db.attendance.length.toLocaleString('en-IN')} records across all classes`}
        actions={
          <Button icon={<Download size={16} />} onClick={exportCSV} className="!rounded-xl !h-10">
            Export CSV
          </Button>
        }
      />

      <div className="card p-4 mb-5">
        <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
          <SearchFilter
            search={{ value: search, placeholder: 'Search student…' }}
            onSearch={setSearch}
            filters={[
              { key: 'cls', value: classFilter, placeholder: 'Class', onChange: setClassFilter, options: classOptions },
              { key: 'status', value: statusFilter, placeholder: 'Status', onChange: setStatusFilter, options: statusOptions },
            ]}
            onClear={() => { setSearch(''); setClassFilter(null); setStatusFilter(null); setDateFilter('') }}
          />
          <div className="lg:ml-auto">
            <Select
              value={dateFilter || undefined}
              placeholder="Filter by date"
              onChange={setDateFilter}
              allowClear
              size="large"
              style={{ minWidth: 160 }}
              options={dates.slice(0, 30).map((d) => ({ value: d, label: formatDate(d) }))}
            />
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <DataTable columns={columns} data={filtered} pageSize={12} emptyIcon={SearchX} emptyTitle="No records match" emptyDescription="Try a different date or clear filters." />
      </div>

      {/* Edit modal */}
      <AntModal
        open={!!editing}
        title={<span className="font-bold">Edit Attendance</span>}
        onCancel={() => setEditing(null)}
        onOk={() => setConfirmSave(true)}
        okText="Save Changes"
        centered
        okButtonProps={{ className: '!rounded-xl' }}
        cancelButtonProps={{ className: '!rounded-xl' }}
      >
        {editing && (
          <div className="space-y-4 py-2">
            <p className="text-sm text-ink-500">
              {editing.student?.name} · {formatDate(editing.date)} · Hour {editing.hour}
            </p>
            <Select
              value={editing.status}
              onChange={(v) => setEditing((e) => ({ ...e, status: v }))}
              options={statusOptions}
              size="large"
              className="w-full"
            />
          </div>
        )}
      </AntModal>

      <ConfirmationModal
        open={confirmSave}
        tone="info"
        confirmLabel="Save"
        title="Confirm attendance edit"
        message="Manual edits are logged and visible in audit reports. Continue?"
        onConfirm={saveEdit}
        onCancel={() => setConfirmSave(false)}
      />

      {/* Detail modal */}
      <AntModal open={!!detail} title={<span className="font-bold">Attendance Detail</span>} footer={null} onCancel={() => setDetail(null)} centered>
        {detail && (
          <div className="space-y-3 py-2 text-sm">
            <div className="flex items-center gap-3">
              <Avatar name={detail.student?.name} />
              <div>
                <p className="font-bold text-ink-900">{detail.student?.name}</p>
                <p className="text-xs text-ink-400">{detail.student?.studentId}</p>
              </div>
              <div className="ml-auto"><StatusBadge status={detail.status} /></div>
            </div>
            <div className="rounded-xl bg-surface-50 border border-surface-200 p-4 space-y-2 text-ink-700">
              <p className="flex justify-between"><span className="text-ink-400">Class</span> {detail.cls?.name}</p>
              <p className="flex justify-between"><span className="text-ink-400">Subject</span> {detail.sub?.name || '—'}</p>
              <p className="flex justify-between"><span className="text-ink-400">Date</span> {formatDate(detail.date)}</p>
              <p className="flex justify-between"><span className="text-ink-400">Hour</span> {detail.hour}</p>
              <p className="flex justify-between"><span className="text-ink-400">Marked via</span> {detail.method === 'qr' ? 'QR Scan' : 'Manual entry'}</p>
            </div>
          </div>
        )}
      </AntModal>
    </div>
  )
}
