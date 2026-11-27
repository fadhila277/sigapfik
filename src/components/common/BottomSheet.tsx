import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-6 bg-slate-950/50 backdrop-blur-[2px] transition-opacity duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="w-full md:max-w-lg max-h-[88dvh] bg-white rounded-t-3xl md:rounded-2xl md:border md:border-slate-200 shadow-2xl flex flex-col overflow-hidden transition-transform duration-200 ease-out"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pt-3 md:pt-5 pb-3 px-5 md:px-6 border-b border-slate-100 shrink-0">
          <div className="w-10 h-1.5 bg-slate-300 rounded-full mx-auto mb-3 md:hidden" />
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-display text-base font-bold text-slate-900 leading-snug">
                {title}
              </h3>
              {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel"
              className="min-h-[40px] min-w-[40px] -mr-2 -mt-1 flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 active:scale-95 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="p-5 md:p-6 overflow-y-auto mobile-scroll flex-1">{children}</div>
      </div>
    </div>
  );
};
