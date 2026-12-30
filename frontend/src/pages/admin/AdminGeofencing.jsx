import { useState } from 'react'
import { Button, Switch, InputNumber, Input } from 'antd'
import { MapPin, Save, Navigation, CircleCheck, CircleX, Info } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { usePageTitle } from '../../context/AuthContext'
import { PageHeader } from '../../components/StatCard'

export default function AdminGeofencing() {
  usePageTitle('Geofencing Settings')
  const { db, update } = useData()
  const geo = db.geofence
  const [form, setForm] = useState({ ...geo, enabled:true, strictMode:true })
  const [saved, setSaved] = useState(false)

  const set = (key, v) => { setForm((f) => ({ ...f, [key]: v })); setSaved(false) }

  const save = async () => {
    if(!form.name?.trim()||!Number.isFinite(form.latitude)||Math.abs(form.latitude)>90||!Number.isFinite(form.longitude)||Math.abs(form.longitude)>180||!Number.isFinite(form.radius)||form.radius<=0){window.alert('Enter valid coordinates and a positive radius.');return}
    try { await update((d) => { d.geofence = { ...d.geofence, ...form } }) } catch { return }
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  // Static "map" preview scaled around college coordinates
  const previewX = 50
  const previewY = 50
  const radiusPx = Math.min(170, Math.max(25, (form.radius / 250) * 70))

  return (
    <div>
      <PageHeader
        title="Geofencing Settings"
        subtitle="Control where students can mark attendance from"
        actions={
          <Button type="primary" icon={<Save size={16} />} onClick={save} className="!rounded-xl !h-10">
            {saved ? 'Saved' : 'Save Settings'}
          </Button>
        }
      />

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <div className="card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center">
                  <MapPin size={19} className="text-primary-600" />
                </div>
                <div>
                  <h3 className="font-bold text-ink-900">Campus Location</h3>
                  <p className="text-xs text-ink-400">Centre point of the allowed zone</p>
                </div>
              </div>
              <div className="text-right">
                <Switch checked disabled />
                <p className="text-[11px] text-ink-400 mt-1">{form.enabled ? 'Geofencing ON' : 'Disabled'}</p>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-ink-700 block mb-1.5">College Name</label>
              <Input value={form.name} onChange={(e) => set('name', e.target.value)} size="large" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-ink-700 block mb-1.5">Latitude</label>
                <InputNumber value={form.latitude} onChange={(v) => set('latitude', v)} size="large" className="!w-full" step={0.0001} />
              </div>
              <div>
                <label className="text-xs font-semibold text-ink-700 block mb-1.5">Longitude</label>
                <InputNumber value={form.longitude} onChange={(v) => set('longitude', v)} size="large" className="!w-full" step={0.0001} />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-ink-700 block mb-1.5">Allowed Radius (metres)</label>
              <InputNumber
                value={form.radius}
                onChange={(v) => set('radius', v)}
                size="large"
                className="!w-full"
                min={50}
                max={5000}
                addonAfter="m"
              />
              <div className="flex flex-wrap gap-2 mt-2">
                {[100, 250, 500, 1000].map((r) => (
                  <button key={r} onClick={() => set('radius', r)} className={`badge cursor-pointer ${form.radius === r ? 'bg-primary-600 text-white' : 'bg-surface-100 text-ink-500'}`}>
                    {r}m
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-surface-50 border border-surface-200 p-4">
              <div>
                <p className="text-sm font-semibold text-ink-900">Strict Mode</p>
                <p className="text-xs text-ink-400">Block attendance submissions outside radius</p>
              </div>
              <Switch checked disabled />
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-bold text-ink-900 mb-3 flex items-center gap-2"><Info size={16} className="text-primary-600" /> Location Permission Instructions</h3>
            <ol className="text-sm text-ink-500 space-y-2.5 list-decimal list-inside leading-relaxed">
              <li>Students must allow <b className="text-ink-900">location access</b> when the browser prompts during QR scanning.</li>
              <li>On mobile, location permission is requested once per session — denied permission blocks check-in.</li>
              <li>Distance is computed from the device GPS to the faculty session centre using the Haversine formula. These settings supply the default centre.</li>
              <li>Attendance is only accepted when the measured distance is within the allowed radius ({form.radius}m).</li>
              <li>Mobile attendance always requires valid GPS coordinates and acceptable accuracy. Distance is verified again by the server when submitted.</li>
            </ol>
          </div>
        </div>

        {/* Map preview */}
        <div className="space-y-6">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-ink-900 flex items-center gap-2"><Navigation size={16} className="text-primary-600" /> Location Preview</h3>
              <span className={`badge ${form.enabled ? 'bg-green-50 text-green-700' : 'bg-surface-100 text-ink-400'}`}>
                {form.enabled ? <CircleCheck size={12} /> : <CircleX size={12} />} {form.enabled ? 'Enforced' : 'Off'}
              </span>
            </div>

            {/* Stylised mock map */}
            <div className="relative h-[420px] rounded-2xl overflow-hidden border border-surface-200 bg-[#e8eef4]">
              {/* grid streets */}
              <div className="absolute inset-0 opacity-40" style={{ backgroundImage: 'linear-gradient(#fff 2px, transparent 2px), linear-gradient(90deg, #fff 2px, transparent 2px)', backgroundSize: '48px 48px' }} />
              {/* "park" blobs */}
              <div className="absolute rounded-full bg-green-200/60 w-40 h-28 -left-6 bottom-10 blur-sm" />
              <div className="absolute rounded-full bg-green-200/50 w-32 h-24 right-8 top-8 blur-sm" />
              {/* water */}
              <div className="absolute bg-blue-200/60 w-10 h-64 left-16 top-0 rotate-12 rounded-full blur-md" />

              {/* allowed radius circle */}
              <div
                className="absolute rounded-full border-2 border-dashed border-primary-500 bg-primary-500/10"
                style={{
                  width: radiusPx * 2, height: radiusPx * 2,
                  left: `calc(${previewX}% - ${radiusPx}px)`,
                  top: `calc(${previewY}% - ${radiusPx}px)`,
                  transition: 'all .4s ease',
                }}
              />
              {/* centre pin */}
              <div className="absolute -translate-x-1/2 -translate-y-full transition-all duration-300" style={{ left: `${previewX}%`, top: `${previewY}%` }}>
                <div className="flex flex-col items-center">
                  <div className="w-9 h-9 rounded-full bg-primary-600 ring-4 ring-white shadow-pop flex items-center justify-center">
                    <MapPin size={16} className="text-white" />
                  </div>
                  <div className="w-0.5 h-2 bg-primary-600" />
                </div>
              </div>
              <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur rounded-xl px-3 py-2 text-xs shadow-sm">
                <p className="font-semibold text-ink-900">{form.name}</p>
                <p className="text-ink-400">{Number(form.latitude).toFixed(4)}, {Number(form.longitude).toFixed(4)} · r={form.radius}m</p>
              </div>
            </div>
            <p className="text-xs text-ink-400 mt-3">Schematic preview only — not a live or to-scale map. Confirm coordinates at the actual classroom.</p>
          </div>

          <div className={`card p-5 flex items-center gap-3 ${saved ? 'border-green-300 bg-green-50/50' : ''}`}>
            {saved ? <CircleCheck size={20} className="text-green-600" /> : <Info size={20} className="text-ink-400" />}
            <p className="text-sm text-ink-500">
              {saved ? 'Geofencing settings saved successfully.' : 'Changes apply to new attendance sessions after saving.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
