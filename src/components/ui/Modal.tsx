import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'

type ModalProps = {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  /** HP: muncul dari bawah (bottom sheet). Desktop tetap di tengah. */
  sheet?: boolean
}

/**
 * Dialog bawaan browser (<dialog>): fokus pindah ke dalam dialog, Tab terkunci di dalamnya,
 * Escape menutup, dan fokus kembali ke tombol pemicu saat ditutup.
 */
export default function Modal({ open, onClose, title, children, sheet }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className={`bg-card p-0 text-ink shadow-lg backdrop:bg-ink/40 ${sheet ? "mx-0 mt-auto mb-0 w-full max-w-none rounded-t-3xl sm:m-auto sm:w-[calc(100%-2rem)] sm:max-w-md sm:rounded-2xl" : "m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl"}`}
    >
      <div className={`flex flex-col ${sheet ? "gap-3 p-5" : "gap-4 p-6"}`}>
        <div className="flex items-start justify-between gap-4">
          <h2 id="modal-title" className={sheet ? "text-body font-semibold" : "text-h3"}>
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
          >
            <X size={20} strokeWidth={1.75} aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
