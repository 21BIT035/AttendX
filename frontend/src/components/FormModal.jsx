import { Modal, Button, Input, Select, DatePicker, message } from 'antd'
import dayjs from 'dayjs'
import { useEffect, useState } from 'react'

export function FormModal({ open, title, fields, initialValues = {}, onSubmit, onCancel, width = 560 }) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [saving,setSaving]=useState(false)

  useEffect(() => {
    if (open) {
      setValues(initialValues)
      setErrors({})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const set = (key, v) => setValues((s) => ({ ...s, [key]: v }))

  const submit = async () => {
    if(saving)return;
    const errs = {}
    fields.forEach((f) => {
      if (f.required !== false && (values[f.key] === undefined || values[f.key] === '' || values[f.key] === null || (typeof values[f.key]==='string'&&!values[f.key].trim()) || (Array.isArray(values[f.key])&&!values[f.key].length))) {
        errs[f.key] = `${f.label} is required`
      }
      if(f.type==='email'&&values[f.key]&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values[f.key]))errs[f.key]='Enter a valid email address';
      if (f.pattern && values[f.key] && !f.pattern.test(values[f.key])) {
        errs[f.key] = f.patternMessage || `Invalid ${f.label}`
      }
    })
    setErrors(errs)
    if (Object.keys(errs).length) return
    setSaving(true);try{await onSubmit(values)}catch(e){message.error(e.message||'Unable to save record')}finally{setSaving(false)}
  }

  return (
    <Modal
      open={open}
      onCancel={saving?undefined:onCancel}
      closable={!saving} maskClosable={!saving}
      footer={null}
      width={width}
      title={<span className="font-bold">{title}</span>}
      centered
    >
      <div className="grid sm:grid-cols-2 gap-4 py-2">
        {fields.map((f) => (
          <div key={f.key} className={f.full ? 'sm:col-span-2' : ''}>
            <label className="text-xs font-semibold text-ink-700 block mb-1.5">
              {f.label}{f.required !== false && <span className="text-red-500"> *</span>}
            </label>
            {f.type === 'select' || f.type === 'multiselect' ? (
              <Select
                mode={f.type === 'multiselect' ? 'multiple' : undefined}
                value={values[f.key]}
                onChange={(v) => set(f.key, v)}
                placeholder={`Select ${f.label.toLowerCase()}`}
                options={f.options}
                showSearch optionFilterProp="label"
                className="w-full"
                size="large"
                status={errors[f.key] ? 'error' : ''}
                allowClear={f.allowClear}
                maxTagCount={2}
              />
            ) : f.type === 'textarea' ? (
              <Input.TextArea
                value={values[f.key]}
                onChange={(e) => set(f.key, e.target.value)}
                rows={3}
                placeholder={f.placeholder}
                status={errors[f.key] ? 'error' : ''}
              />
            ) : f.type === 'date' ? (
              <DatePicker
                value={values[f.key] ? dayjs(values[f.key]) : null}
                onChange={(v) => set(f.key, v ? v.format('YYYY-MM-DD') : null)}
                className="w-full"
                size="large"
              />
            ) : (
              <Input
                size="large"
                type={f.type || 'text'}
                value={values[f.key]}
                onChange={(e) => set(f.key, e.target.value)}
                placeholder={f.placeholder}
                status={errors[f.key] ? 'error' : ''}
              />
            )}
            {errors[f.key] && <p className="text-xs text-red-500 mt-1">{errors[f.key]}</p>}
          </div>
        ))}
      </div>
      <div className="flex justify-end gap-3 mt-4">
        <Button onClick={onCancel} disabled={saving} className="!rounded-xl !px-5">Cancel</Button>
        <Button type="primary" onClick={submit} loading={saving} className="!rounded-xl !px-5">
          {initialValues?.id ? 'Save Changes' : 'Create'}
        </Button>
      </div>
    </Modal>
  )
}
