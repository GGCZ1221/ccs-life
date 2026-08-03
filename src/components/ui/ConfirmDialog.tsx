import { type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AlertTriangle } from 'lucide-react'
import { Button } from './Button'

interface ConfirmDialogProps {
  open: boolean
  title?: string
  message: ReactNode
  confirmText?: string
  cancelText?: string
  variant?: 'danger' | 'primary'
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  title = '确认操作',
  message,
  confirmText = '确认',
  cancelText = '取消',
  variant = 'danger',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/20 animate-fade-in" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-float w-full max-w-sm p-6 animate-scale-in">
        <div className="flex flex-col items-center text-center">
          {variant === 'danger' && (
            <div className="w-12 h-12 rounded-full bg-error/10 flex items-center justify-center mb-4">
              <AlertTriangle size={24} className="text-error" />
            </div>
          )}
          <h2 className="text-h2 text-ink-900 mb-2">{title}</h2>
          <div className="text-body-sm text-ink-400 mb-6">{message}</div>
          <div className="flex gap-3 w-full">
            <Button variant="secondary" fullWidth onClick={onCancel}>
              {cancelText}
            </Button>
            <Button variant={variant} fullWidth onClick={onConfirm}>
              {confirmText}
            </Button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}
