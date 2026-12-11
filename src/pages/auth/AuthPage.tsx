import { ArrowLeft, Check, Circle, Info } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import PageIntro from '../../components/layout/PageIntro'
import Button from '../../components/ui/Button'
import Field from '../../components/ui/Field'
import { usePageTitle } from '../../hooks/usePageTitle'
import { isDemo } from '../../lib/demo'
import { DEMO_ACCOUNT, login, loginWithGoogle, register, useUser } from '../../lib/authStore'

import { emailOk, fieldStatus, formatPhone, passwordOk, passwordRules, passwordStrength, waHint, waOk } from '../../lib/validate'

const strengthText = ['', 'Lemah', 'Sedang', 'Kuat']
const strengthTone = ['bg-border', 'bg-amber-500', 'bg-amber-400', 'bg-primary-darker']

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1Z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9Z" />
    </svg>
  )
}

export default function AuthPage() {
  const [params, setParams] = useSearchParams()
  const daftar = params.get('mode') === 'daftar'
  const next = params.get('next') || '/mentor'
  const reason = params.get('alasan')
  const user = useUser()
  const navigate = useNavigate()
  usePageTitle(daftar ? 'Daftar akun' : 'Masuk')

  const [v, setV] = useState({ name: '', business: '', whatsapp: '', email: '', password: '' })
  const [errors, setErrors] = useState<Partial<Record<keyof typeof v | 'form', string>>>({})
  const [googleOpen, setGoogleOpen] = useState(false)
  // Email baru dinilai setelah kolom ditinggalkan, supaya tidak "salah" saat masih mengetik
  const [emailLeft, setEmailLeft] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)

  if (user) return <Navigate to={next} replace />

  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => {
    // Nomor HP otomatis dikelompokkan 4-4-4 saat diketik
    const val = k === 'whatsapp' ? formatPhone(e.target.value) : e.target.value
    setV((p) => ({ ...p, [k]: val }))
    if (errors[k] || errors.form) setErrors((p) => ({ ...p, [k]: undefined, form: undefined }))
  }

  const switchMode = () => {
    const p = new URLSearchParams(params)
    if (daftar) p.delete('mode')
    else p.set('mode', 'daftar')
    setParams(p, { replace: true })
    setErrors({})
    setEmailLeft(false)
  }

  const back = () => (window.history.length > 1 ? navigate(-1) : navigate('/'))
  const strength = passwordStrength(v.password)

  const focusError = () => requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const errs: typeof errors = {}
    if (daftar) {
      if (!v.name.trim()) errs.name = 'Nama belum diisi. Tulis nama lengkapmu.'
      if (!v.business.trim()) errs.business = 'Nama usaha belum diisi. Contoh: Warung Kopi Senja.'
      if (!waOk(v.whatsapp)) errs.whatsapp = 'Nomor WhatsApp belum benar. Contoh: 081234567890.'
    }
    if (!v.email.trim()) errs.email = 'Email belum diisi.'
    else if (!emailOk(v.email)) errs.email = 'Format email belum benar, contoh: nama@gmail.com.'
    if (!v.password) errs.password = 'Kata sandi belum diisi.'
    else if (daftar && !passwordOk(v.password)) errs.password = 'Kata sandi belum memenuhi syarat di bawah.'
    if (Object.keys(errs).length) {
      setErrors(errs)
      focusError()
      return
    }
    const err = daftar
      ? register({ name: v.name.trim(), business: v.business.trim(), whatsapp: v.whatsapp.trim(), email: v.email, password: v.password })
      : login(v.email, v.password)
    if (err) setErrors({ form: err })
    else navigate(next, { replace: true })
  }

  const google = () => {
    loginWithGoogle('umkm.contoh@gmail.com', 'Pengguna Google')
    navigate(next, { replace: true })
  }

  return (
    <>
      <PageIntro
        breadcrumb={
          <button type="button" onClick={back} className="-ml-2 inline-flex min-h-11 items-center gap-2 rounded-full px-2 text-small font-medium text-muted-foreground hover:text-ink">
            <ArrowLeft size={18} aria-hidden /> Kembali
          </button>
        }
        title={daftar ? 'Daftar akun Sorota' : 'Masuk ke Sorota'}
        intro={daftar ? 'Sekali daftar, data dirimu terisi otomatis setiap kali memesan sesi.' : 'Masuk untuk memesan sesi dan melihat status pesananmu di Sesi saya.'}
      />
      <div className="px-4 pb-24 sm:px-8">
        <div className="mx-auto max-w-md">
          {reason === 'pesan' && (
            <p role="status" className="mb-5 flex gap-2.5 rounded-2xl border border-info-subtle bg-info-subtle/40 p-4 text-small text-ink">
              <Info size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-primary-darker" aria-hidden />
              Masuk dulu untuk memesan sesi. Setelah itu kamu langsung kembali ke formulir pemesanan.
            </p>
          )}
          {reason === 'sesi' && (
            <p role="status" className="mb-5 flex gap-2.5 rounded-2xl border border-info-subtle bg-info-subtle/40 p-4 text-small text-ink">
              <Info size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-primary-darker" aria-hidden />
              Masuk untuk melihat semua sesi dan status pesananmu.
            </p>
          )}

          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <form ref={formRef} onSubmit={submit} noValidate className="flex flex-col gap-5">
              {daftar && (
                <>
                  <Field label="Nama lengkap" autoComplete="name" autoCapitalize="words" value={v.name} onChange={set('name')} error={errors.name} status={fieldStatus(v.name, true)} />
                  <Field label="Nama usaha" placeholder="Contoh: Warung Kopi Senja" autoComplete="organization" value={v.business} onChange={set('business')} error={errors.business} status={fieldStatus(v.business, true)} />
                  <Field
                    label="Nomor WhatsApp"
                    type="tel"
                    inputMode="tel"
                    placeholder="0812-3456-7890"
                    labelNote="untuk kirim link Google Meet"
                    autoComplete="tel"
                    value={v.whatsapp}
                    onChange={set('whatsapp')}
                    error={errors.whatsapp}
                    status={fieldStatus(v.whatsapp, waOk(v.whatsapp))}
                    badText={waHint(v.whatsapp)}
                  />
                </>
              )}
              <Field
                label="Email"
                type="email" inputMode="email" placeholder="nama@email.com" autoComplete="email" autoCapitalize="none" spellCheck={false} value={v.email}
                onChange={set('email')}
                onBlur={() => setEmailLeft(true)}
                error={errors.email}
                status={emailOk(v.email) ? 'ok' : emailLeft ? fieldStatus(v.email, false) : undefined}
                badText="Format email belum benar, contoh: nama@gmail.com"
              />
              <Field
                label="Kata sandi"
                type="password"
                autoComplete={daftar ? 'new-password' : 'current-password'}
                value={v.password}
                onChange={set('password')}
                error={errors.password}
                status={daftar && passwordOk(v.password) ? 'ok' : undefined}
              />
              {daftar && (
                <div className="-mt-3 flex flex-col gap-2" aria-live="polite">
                  {/* Meter kekuatan: 3 batang + teks */}
                  <div className="flex items-center gap-2">
                    <div className="flex flex-1 gap-1" aria-hidden>
                      {[1, 2, 3].map((i) => (
                        <span key={i} className={`h-1 flex-1 rounded-full transition-colors ${i <= strength ? strengthTone[strength] : 'bg-border'}`} />
                      ))}
                    </div>
                    <span className="w-12 text-right text-caption font-medium text-ink">{strength ? strengthText[strength] : ''}</span>
                  </div>
                  <ul className="flex flex-col gap-1">
                    {passwordRules.map((r) => {
                      const ok = r.test(v.password)
                      return (
                        <li key={r.id} className={`flex items-center gap-2 text-caption ${ok ? 'text-ink' : 'text-muted-foreground'}`}>
                          {ok ? <Check size={14} strokeWidth={3} className="text-primary-darker" aria-hidden /> : <Circle size={14} aria-hidden />}
                          {r.label}
                          <span className="sr-only">{ok ? ', terpenuhi' : ', belum'}</span>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )}
              {errors.form && (
                <p role="alert" className="rounded-lg border border-destructive-subtle bg-destructive-subtle/40 p-3 text-small text-ink">
                  {errors.form}
                </p>
              )}
              <Button type="submit" size="lg" className="w-full">
                {daftar ? 'Daftar' : 'Masuk'}
              </Button>
            </form>

            {/* Google hanya di Masuk, di bawah tombol utama (akun Google otomatis dibuat saat pertama masuk) */}
            {!daftar && (
              <>
                <div className="my-5 flex items-center gap-3 text-caption text-muted-foreground">
                  <span className="h-px flex-1 bg-border" /> atau <span className="h-px flex-1 bg-border" />
                </div>
                <Button variant="secondary" size="lg" className="w-full" icon={<GoogleIcon />} onClick={() => setGoogleOpen((o) => !o)} aria-expanded={googleOpen}>
                  Lanjut dengan Google
                </Button>
                {googleOpen && (
                  <div className="mt-3 rounded-xl border border-border p-3">
                    <p className="text-caption text-muted-foreground">Pilih akun Google</p>
                    <button type="button" onClick={google} className="mt-2 flex min-h-11 w-full items-center gap-3 rounded-lg px-2 text-left hover:bg-muted">
                      <span className="flex size-9 items-center justify-center rounded-full bg-primary-subtle text-small font-semibold text-primary-darker">PG</span>
                      <span>
                        <span className="block text-small font-medium text-ink">Pengguna Google</span>
                        <span className="block text-caption text-muted-foreground">umkm.contoh@gmail.com</span>
                      </span>
                    </button>
                  </div>
                )}
              </>
            )}

            <p className="mt-6 text-center text-small text-muted-foreground">
              {daftar ? 'Sudah punya akun?' : 'Belum punya akun?'}{' '}
              <button type="button" onClick={switchMode} className="font-semibold text-primary-darker underline-offset-4 hover:underline">
                {daftar ? 'Masuk' : 'Daftar'}
              </button>
            </p>
          </div>

          {isDemo() && (
          <p className="mt-5 text-caption text-muted-foreground">
            Prototipe: akun contoh <b className="font-medium text-ink">{DEMO_ACCOUNT.email}</b> / <b className="font-medium text-ink">{DEMO_ACCOUNT.password}</b> sudah berisi riwayat sesi.{' '}
            <Link to="/bantuan" className="underline">
              Butuh bantuan?
            </Link>
          </p>
          )}
        </div>
      </div>
    </>
  )
}
