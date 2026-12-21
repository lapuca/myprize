import { AlertCircle, Bell, CheckCircle2 } from 'lucide-react';
import { ToastMessage, ToastType } from '../types';

interface ToastContainerProps {
  toasts: ToastMessage[];
}

const STYLE_MAP: Record<ToastType, string> = {
  success: 'bg-emerald-600 text-white',
  warning: 'bg-amber-500 text-white',
  error: 'bg-rose-500 text-white',
  info: 'bg-slate-800 text-white',
};

export function ToastContainer({ toasts }: ToastContainerProps) {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2 pointer-events-none w-max max-w-[92vw]">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`${STYLE_MAP[toast.type]} px-5 py-3 rounded-2xl shadow-xl text-sm font-bold flex items-center gap-2 animate-pop pointer-events-auto transition-all duration-250 ${
            toast.exiting ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <Bell className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
