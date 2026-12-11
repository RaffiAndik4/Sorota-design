import { LogOut } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PageIntro from '../../components/layout/PageIntro'
import Button from '../../components/ui/Button'
import { buttonClasses } from '../../components/ui/buttonStyles'
import Field from '../../components/ui/Field'
import { usePageTitle } from '../../hooks/usePageTitle'
import { logout, updateProfile, useUser } from '../../lib/authStore'

import { fieldStatus, formatPhone, waHint, waOk } from '../../lib/validate'

export default function AccountPage() {
  const user = useUser()!
  const navigate = useNavigate()
  usePageTitle('Akun saya')
  const [v, setV] = useState({ name: user.name, business: user.business, whatsapp: formatPhone(user.whatsapp) })
  const [err, setErr] = useState<Partial<typeof v>>({})
  const [saved, setSaved] = useState(false)

  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => {
    const val = k === 'whatsapp' ? formatPhone(e.target.value) : e.target.value
    setV((p) => ({ ...p, [k]: val }))
    setSaved(false)
  }

  const save = (e: FormEvent) => {
    e.preventDefault()
    const x: Partial<typeof v> = {}
    if (!v.name.trim()) x.name = 'Nama belum diisi.'
    if (v.whatsapp && !waOk(v.whatsapp)) x.whatsapp = 'Nomor WhatsApp belum benar. Contoh: 081234567890.'
    setErr(x)
    if (Object.keys(x).length) return
    updateProfile({ name: v.name.trim(), business: v.business.trim(), whatsapp: v.whatsapp.trim() })
    setSaved(true)
  }

  return (
    <>
      <PageIntro title="Akun saya" intro={`Masuk sebagai ${user.email}${user.provider === 'google' ? ' (Google)' : ''}.`} />
      <div className="px-4 pb-24 sm:px-8">
        <div className="mx-auto flex max-w-md flex-col gap-6">
          <form onSubmit={save} noValidate className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <h2 className="text-h3 text-ink">Profil</h2>
            <Field label="Nama lengkap" autoComplete="name" autoCapitalize="words" value={v.name} onChange={set('name')} error={err.name} status={fieldStatus(v.name, true)} />
            <Field label="Nama usaha" autoComplete="organization" value={v.business} onChange={set('business')} status={fieldStatus(v.business, true)} />
            <Field label="Nomor WhatsApp" type="tel" inputMode="tel" autoComplete="tel" placeholder="0812-3456-7890" labelNote="untuk kirim link Google Meet" value={v.whatsapp} onChange={set('whatsapp')} error={err.whatsapp} status={fieldStatus(v.whatsapp, waOk(v.whatsapp))} badText={waHint(v.whatsapp)} />
            <div className="flex items-center gap-3">
              <Button type="submit">Simpan</Button>
              {saved && (
                <span role="status" className="text-small text-primary-darker">
                  Tersimpan
                </span>
              )}
            </div>
          </form>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link to="/mentor?tab=sesi" className={`${buttonClasses('primary', 'md')} flex-1`}>
              Lihat sesi saya
            </Link>
            {/* Aksi keluar: latar merah penuh, teks putih (red-600 + putih kontras ±4,8:1, lolos WCAG) */}
            <Button
              variant="secondary"
              className="flex-1 border-transparent! bg-red-600! text-white! hover:bg-red-700!"
              icon={<LogOut size={16} aria-hidden />}
              onClick={() => {
                logout()
                navigate('/')
              }}
            >
              Keluar
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}
