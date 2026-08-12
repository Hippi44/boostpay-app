import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { cn } from '@/lib/cn';
import styles from './Toast.module.css';

export type ToastKind = 'success' | 'error' | 'info';

export interface Toast {
  id: string;
  kind: ToastKind;
  message: string;
  title?: string;
}

const icons = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
} as const;

interface ToastViewportProps {
  toasts: Toast[];
  onDismiss: (id: string) => void;
}

export function ToastViewport({ toasts, onDismiss }: ToastViewportProps) {
  if (!toasts.length) return null;

  return (
    <div className={styles.viewport} role="region" aria-label="Уведомления">
      {toasts.map((toast) => {
        const Icon = icons[toast.kind];
        return (
          <div
            key={toast.id}
            className={cn(styles.toast, styles[toast.kind])}
            role={toast.kind === 'error' ? 'alert' : 'status'}
          >
            <Icon size={20} className={styles.icon} aria-hidden />
            <div className={styles.body}>
              {toast.title && <p className={styles.title}>{toast.title}</p>}
              <p className={styles.message}>{toast.message}</p>
            </div>
            <button
              type="button"
              className={styles.close}
              onClick={() => onDismiss(toast.id)}
              aria-label="Закрыть уведомление"
            >
              <X size={16} aria-hidden />
            </button>
          </div>
        );
      })}
    </div>
  );
}
