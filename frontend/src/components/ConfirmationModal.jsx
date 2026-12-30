import { Modal, Button, message as toast } from 'antd'
import {isValidElement,useState} from 'react'
import { AlertTriangle, Info, CheckCircle } from 'lucide-react'

export function ConfirmationModal({ open, title, message, confirmLabel = 'Delete', onConfirm, onCancel, tone = 'danger', icon }) {
  const [saving,setSaving]=useState(false);
  const confirm=async()=>{if(saving)return;setSaving(true);try{await onConfirm?.()}catch(e){toast.error(e.message||'Unable to complete action')}finally{setSaving(false)}};
  const custom=typeof icon==='function'||(icon&&typeof icon==='object'&&[Symbol.for('react.forward_ref'),Symbol.for('react.memo'),Symbol.for('react.lazy')].includes(icon.$$typeof)&&!isValidElement(icon))?icon:null;
  const Icon = custom || (tone === 'danger' ? AlertTriangle : tone === 'success' ? CheckCircle : Info)
  const color = tone === 'danger' ? 'text-red-500 bg-red-50' : tone === 'success' ? 'text-green-600 bg-green-50' : 'text-primary-600 bg-primary-50'
  return (
    <Modal open={open} onCancel={saving?undefined:onCancel} closable={!saving} maskClosable={!saving} footer={null} width={420} centered>
      <div className="text-center py-4">
        <div className={`w-14 h-14 rounded-full ${color} flex items-center justify-center mx-auto mb-4`}>
          {isValidElement(icon)?icon:<Icon size={26} />}
        </div>
        <h3 className="text-lg font-bold text-ink-900">{title}</h3>
        <p className="text-sm text-ink-500 mt-2">{message}</p>
        <div className="flex gap-3 mt-6 justify-center">
          <Button onClick={onCancel} disabled={saving} className="!rounded-xl !px-5">
            Cancel
          </Button>
          <Button
            type="primary"
            danger={tone === 'danger'}
            onClick={confirm}
            loading={saving}
            className="!rounded-xl !px-5"
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
