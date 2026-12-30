import React, { createContext, useContext, useState, useCallback } from 'react';
import { Check, AlertCircle, X, Info } from 'lucide-react';

type ToastVariant = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, variant: ToastVariant = 'success') => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev.slice(-3), { id, message, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, variant === 'error' ? 6000 : 3500);
    },
    [],
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none no-print"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role={toast.variant === 'error' ? 'alert' : 'status'}
            className={`pointer-events-auto flex items-start gap-3 px-4 py-3 border shadow-sm transition-all duration-200 ${
              toast.variant === 'success'
                ? 'bg-[#EBF5F0] border-[#1F5E43]/30 text-[#16422F]'
                : toast.variant === 'error'
                  ? 'bg-[#FDF2F2] border-[#9B2C2C]/30 text-[#7A2020]'
                  : 'bg-white border-[#DCD3C4] text-[#1E1B18]'
            }`}
          >
            {toast.variant === 'success' && <Check className="w-4 h-4 mt-0.5 shrink-0" />}
            {toast.variant === 'error' && <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />}
            {toast.variant === 'info' && <Info className="w-4 h-4 mt-0.5 shrink-0" />}
            <span className="text-sm leading-snug flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
              className="opacity-60 hover:opacity-100 p-0.5 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
