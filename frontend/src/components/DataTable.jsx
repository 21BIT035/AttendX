import { useState, useMemo } from 'react'
import { Input, Select, Table as AntTable } from 'antd'
import { Search, Filter, X } from 'lucide-react'
import { EmptyState } from './StatCard'

export function SearchFilter({ search, onSearch, filters = [], onClear }) {
  const activeFilters = filters.some((f) => f.value)
  return (
    <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
      <Input
        prefix={<Search size={16} className="text-ink-400" />}
        placeholder={search.placeholder}
        value={search.value}
        onChange={(e) => onSearch(e.target.value)}
        allowClear
        size="large"
        className="rounded-xl lg:max-w-xs"
      />
      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <Select
            key={f.key}
            value={f.value || undefined}
            placeholder={f.placeholder}
            onChange={(v) => f.onChange(v)}
            allowClear
            size="large"
            style={{ minWidth: 160 }}
            options={f.options}
          />
        ))}
        {activeFilters && onClear && (
          <button onClick={onClear} className="btn-secondary !py-1.5 !px-3 !text-xs">
            <X size={14} /> Clear
          </button>
        )}
      </div>
    </div>
  )
}

export function DataTable({
  columns,
  data,
  pageSize = 10,
  emptyIcon,
  emptyTitle = 'No records found',
  emptyDescription,
  rowKey = 'id',
  loading,
}) {
  const [page, setPage] = useState(1)
  const current = Math.min(page, Math.max(1, Math.ceil(data.length/pageSize)))

  return (
    <AntTable
      rowKey={rowKey}
      loading={loading}
      columns={columns}
      dataSource={data}
      scroll={{ x: 'max-content' }}
      pagination={{
        current,
        pageSize,
        total: data.length,
        onChange: (p) => setPage(p),
        showSizeChanger: false,
        showTotal: (t) => `Showing ${t ? (current - 1) * pageSize + 1 : 0}-${Math.min(current * pageSize, t)} of ${t}`,
        className: '!mb-0',
      }}
      locale={{
        emptyText: (
          <EmptyState icon={emptyIcon} title={emptyTitle} description={emptyDescription} />
        ),
      }}
      className="[&_.ant-table]:!bg-transparent [&_.ant-table-thead_.ant-table-cell]:!bg-surface-50 [&_.ant-table-thead_.ant-table-cell]:!rounded-none [&_.ant-table-cell]:!border-surface-200/70 [&_.ant-table]:!rounded-2xl"
    />
  )
}
