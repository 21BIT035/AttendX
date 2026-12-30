// Formatting and export helpers only. No browser record storage.
export function calcAttendancePercent(db, filterFn) {
  const recs = db.attendance.filter(filterFn)
  if (!recs.length) return 0
  const present = recs.filter((r) => r.status === 'present').length
  return Math.round((present / recs.length) * 1000) / 10
}

export function formatDate(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function formatDateShort(iso) {
  const d = new Date(iso)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
}

export function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 30) return `${days}d ago`
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
}

export function toCSV(rows, headers) {
  const head = headers.map((h) => h.label).join(',')
  const body = rows
    .map((row) =>
      headers
        .map((h) => {
          const v = typeof h.key === 'function' ? h.key(row) : row[h.key]
          return `"${String(v ?? '').replace(/^[=+\-@\t\r]/,"'$&").replace(/"/g, '""')}"`
        })
        .join(',')
    )
    .join('\n')
  return `${head}\n${body}`
}

export function downloadCSV(filename, rows, headers) {
  const csv = toCSV(rows, headers)
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

