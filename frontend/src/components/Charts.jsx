import {
  ResponsiveContainer, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, Area, AreaChart, RadialBarChart, RadialBar,
} from 'recharts'

const AXIS = { fontSize: 11, fill: '#8f96b0' }

const tooltipStyle = {
  borderRadius: 12,
  border: '1px solid #e6e9f2',
  boxShadow: '0 12px 32px -16px rgba(17,21,39,.18)',
  fontSize: 12,
  fontWeight: 600,
}

export function AttendanceLineChart({ data, xKey = 'name', series = [] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e6e9f2" vertical={false} />
        <XAxis dataKey={xKey} tick={AXIS} axisLine={false} tickLine={false} />
        <YAxis tick={AXIS} axisLine={false} tickLine={false} domain={[0, 100]} unit="%" />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`]} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
        {series.map((s, i) => (
          <Line
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.name}
            stroke={s.color || ['#3b6bef', '#0d9488', '#7c3aed', '#d97706'][i % 4]}
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 5 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  )
}

export function AttendanceBarChart({ data, xKey = 'name', series = [], height = 280, horizontal }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout={horizontal ? 'vertical' : 'horizontal'} margin={{ top: 8, right: 8, left: horizontal ? 20 : -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e6e9f2" vertical={!horizontal} horizontal={horizontal} />
        {horizontal ? (
          <>
            <XAxis type="number" tick={AXIS} axisLine={false} tickLine={false} domain={[0, 100]} unit="%" />
            <YAxis type="category" dataKey={xKey} tick={AXIS} axisLine={false} tickLine={false} width={90} />
          </>
        ) : (
          <>
            <XAxis dataKey={xKey} tick={AXIS} axisLine={false} tickLine={false} />
            <YAxis tick={AXIS} axisLine={false} tickLine={false} />
          </>
        )}
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(59,107,239,0.06)' }} />
        {series.length > 0 && <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />}
        {series.map((s, i) => (
          <Bar key={s.key} dataKey={s.key} name={s.name} fill={s.color || ['#3b6bef', '#0d9488', '#7c3aed', '#d97706'][i % 4]} radius={horizontal ? [0, 8, 8, 0] : [8, 8, 0, 0]} maxBarSize={horizontal ? 18 : 42} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  )
}

const PIE_COLORS = ['#3b6bef', '#0d9488', '#7c3aed', '#d97706', '#dc2626', '#2563eb']

export function AttendancePieChart({ data, height = 260, innerRadius = 60 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={innerRadius} outerRadius={95} paddingAngle={3} strokeWidth={0}>
          {data.map((_, i) => (
            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  )
}

export function AttendanceAreaChart({ data, xKey = 'name', series = [] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id="gradPrimary" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b6bef" stopOpacity={0.25} />
            <stop offset="100%" stopColor="#3b6bef" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e6e9f2" vertical={false} />
        <XAxis dataKey={xKey} tick={AXIS} axisLine={false} tickLine={false} />
        <YAxis tick={AXIS} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={tooltipStyle} />
        {series.map((s, i) => (
          <Area key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={s.color || '#3b6bef'} strokeWidth={2.5} fill="url(#gradPrimary)" />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function PercentageRing({ value, label = 'Attendance', size = 180 }) {
  const data = [{ name: label, value, fill: value >= 75 ? '#16a34a' : value >= 60 ? '#d97706' : '#dc2626' }]
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart innerRadius="72%" outerRadius="100%" data={data} startAngle={90} endAngle={-270}>
          <RadialBar background={{ fill: '#f1f3f9' }} dataKey="value" cornerRadius={50} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-ink-900">{value}%</span>
        <span className="text-xs text-ink-400">{label}</span>
      </div>
    </div>
  )
}
