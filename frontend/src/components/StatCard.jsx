export function StatCard({ icon: Icon, label, value, sub, tone = 'primary', trend }) {
  const tones = {
    primary: { bg: 'bg-primary-50', fg: 'text-primary-600', ring: 'ring-primary-100' },
    success: { bg: 'bg-green-50', fg: 'text-green-600', ring: 'ring-green-100' },
    warning: { bg: 'bg-amber-50', fg: 'text-amber-600', ring: 'ring-amber-100' },
    danger: { bg: 'bg-red-50', fg: 'text-red-600', ring: 'ring-red-100' },
    violet: { bg: 'bg-violet-50', fg: 'text-violet-600', ring: 'ring-violet-100' },
    teal: { bg: 'bg-teal-50', fg: 'text-teal-600', ring: 'ring-teal-100' },
  }
  const t = tones[tone] || tones.primary
  return (
    <div className="card p-5 flex flex-col gap-3 hover:shadow-card transition-shadow duration-300 animate-fadeUp">
      <div className="flex items-center justify-between">
        <div className={`w-11 h-11 rounded-xl ${t.bg} ${t.ring} ring-1 flex items-center justify-center`}>
          {Icon && <Icon size={22} className={t.fg} />}
        </div>
        {trend != null && (
          <span className={`badge ${trend >= 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <div>
        <p className="text-2xl font-bold text-ink-900 tracking-tight">{value}</p>
        <p className="text-sm text-ink-500 mt-0.5">{label}</p>
      </div>
      {sub && <p className="text-xs text-ink-400">{sub}</p>}
    </div>
  )
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold text-ink-900 tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-ink-500 mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center animate-fadeIn">
      {Icon && (
        <div className="w-16 h-16 rounded-2xl bg-primary-50 flex items-center justify-center mb-4">
          <Icon size={28} className="text-primary-400" />
        </div>
      )}
      <h3 className="text-base font-semibold text-ink-900">{title}</h3>
      {description && <p className="text-sm text-ink-500 mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function LoadingState({ rows = 5 }) {
  return (
    <div className="space-y-3 p-6">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-12 rounded-xl bg-gradient-to-r from-surface-100 via-surface-200 to-surface-100 bg-[length:800px_100%] animate-[shimmer_1.6s_infinite]"
          style={{ animationDelay: `${i * 0.1}s` }}
        />
      ))}
    </div>
  )
}

export function StatusBadge({ status }) {
  const map = {
    active: 'bg-green-50 text-green-700',
    inactive: 'bg-surface-100 text-ink-500',
    present: 'bg-green-50 text-green-700',
    absent: 'bg-red-50 text-red-700',
    'live': 'bg-green-50 text-green-700',
    closed: 'bg-surface-100 text-ink-500',
    scheduled: 'bg-primary-50 text-primary-700',
    warning: 'bg-amber-50 text-amber-700',
    success: 'bg-green-50 text-green-700',
    info: 'bg-primary-50 text-primary-700',
  }
  return <span className={`badge ${map[status] || 'bg-surface-100 text-ink-500'}`}>{String(status).replace(/^\w/, (c) => c.toUpperCase())}</span>
}

export function Avatar({ name, size = 'md' }) {
  const initials = name
    ?.replace(/^(Dr\.|Prof\.|Mr\.|Mrs\.)\s*/, '')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
  const sizes = { sm: 'w-8 h-8 text-xs', md: 'w-9 h-9 text-sm', lg: 'w-12 h-12 text-base' }
  const palette = ['bg-primary-100 text-primary-700', 'bg-violet-100 text-violet-700', 'bg-teal-100 text-teal-700', 'bg-amber-100 text-amber-700', 'bg-rose-100 text-rose-700']
  const idx = (name || '').length % palette.length
  return (
    <span className={`inline-flex items-center justify-center rounded-full font-bold shrink-0 ${sizes[size]} ${palette[idx]}`}>
      {initials || '?'}
    </span>
  )
}
