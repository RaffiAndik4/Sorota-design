import { AlertCircle, Check, Eye, EyeOff, X, XCircle } from 'lucide-react'
import { useId, useState, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react'

type CommonProps = {
  label: string
  helper?: string
  /** Pesan error: sebutkan apa yang salah dan cara memperbaikinya. */
  error?: string
  optional?: boolean
  /** Penanda netral di kanan kolom: centang bila sudah sesuai, silang bila belum (tanpa warna merah) */
  status?: 'ok' | 'bad'
  /** Pesan saat status 'bad' (netral, bukan merah): jelaskan apa yang kurang */
  badText?: string
  /** Keterangan kecil di samping label, mis. untuk apa isian ini dipakai */
  labelNote?: string
}

type FieldProps = CommonProps &
  (
    | ({ multiline?: false } & InputHTMLAttributes<HTMLInputElement>)
    | ({ multiline: true } & TextareaHTMLAttributes<HTMLTextAreaElement>)
  )

function StatusMark({ status, className }: { status: 'ok' | 'bad'; className: string }) {
  return (
    <span className={`pointer-events-none absolute flex size-5 items-center justify-center rounded-full ${className} ${status === 'ok' ? 'bg-primary-darker text-white' : 'bg-muted-foreground/15 text-muted-foreground'}`}>
      {status === 'ok' ? <Check size={13} strokeWidth={3} aria-hidden /> : <X size={13} strokeWidth={3} aria-hidden />}
      <span className="sr-only">{status === 'ok' ? 'Sudah sesuai' : 'Belum sesuai'}</span>
    </span>
  )
}

export default function Field(props: FieldProps) {
  const { label, helper, error, optional, multiline, status, badText, labelNote, className = '', ...rest } = props
  const id = useId()
  // Kata sandi: tombol mata untuk lihat/sembunyikan isian
  const isPassword = !multiline && (rest as InputHTMLAttributes<HTMLInputElement>).type === 'password'
  const [reveal, setReveal] = useState(false)
  const helpId = `${id}-help`
  const errId = `${id}-err`
  const describedBy = [helper || badText ? helpId : null, error ? errId : null].filter(Boolean).join(' ') || undefined

  // Fokus: ganti outline berjarak (terlihat dobel dengan garis hijau) jadi pendaran yang menempel di garis kolom
  const cls = `w-full rounded-lg bg-muted/60 px-3 focus:bg-card focus-visible:outline-none focus:ring-4 focus:ring-primary-darker/15 text-body text-ink placeholder:text-muted-foreground transition-colors duration-200 disabled:cursor-not-allowed disabled:bg-muted ${
    error
      ? 'border-2 border-destructive bg-destructive-subtle/30 focus:outline-destructive'
      : status === 'ok'
        ? 'border-2 border-primary-darker' // sudah sesuai: garis berubah hijau
        : 'border border-input hover:border-muted-foreground focus:border-primary-darker'
  } ${isPassword ? (status ? 'pr-20' : 'pr-12') : status ? 'pr-10' : ''} ${className}`

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-small font-medium text-ink">
        {label}
        {optional && <span className="ml-1 font-normal text-muted-foreground">(opsional)</span>}
        {labelNote && <span className="ml-1 font-normal text-muted-foreground">· {labelNote}</span>}
      </label>
      {multiline ? (
        <div className="relative">
          <textarea
            id={id}
            aria-invalid={!!error || status === 'bad'}
            aria-describedby={describedBy}
            className={`${cls} block min-h-28 py-2.5`}
            {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
          />
          {status && <StatusMark status={status} className="top-3 right-3" />}
        </div>
      ) : (
        <div className="relative">
          <input
            id={id}
            aria-invalid={!!error || status === 'bad'}
            aria-describedby={describedBy}
            className={`${cls} min-h-11`}
            {...(rest as InputHTMLAttributes<HTMLInputElement>)}
            {...(isPassword ? { type: reveal ? 'text' : 'password' } : {})}
          />
          {status && <StatusMark status={status} className="top-1/2 right-3 -translate-y-1/2" />}
          {isPassword && (
            <button
              type="button"
              onClick={() => setReveal((r) => !r)}
              aria-label={reveal ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              aria-pressed={reveal}
              className={`absolute top-1/2 ${status ? 'right-9' : 'right-1'} inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:text-ink`}
            >
              {reveal ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
            </button>
          )}
        </div>
      )}
      {status === 'bad' && badText && !error ? (
        <p id={helpId} aria-live="polite" className="flex items-start gap-1.5 text-caption font-medium text-ink">
          <XCircle size={16} className="mt-px shrink-0 text-muted-foreground" aria-hidden />
          {badText}
        </p>
      ) : helper && !error && (
        <p id={helpId} className="text-caption text-muted-foreground">
          {helper}
        </p>
      )}
      {error && (
        // Teks merah tua (red-700, kontras ±6,5:1 di atas putih) supaya lolos WCAG; #EF4444 sendiri tidak lolos 4,5:1.
        <p id={errId} role="alert" className="flex items-start gap-1.5 text-caption font-medium text-red-700">
          <AlertCircle size={16} className="mt-px shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  )
}
