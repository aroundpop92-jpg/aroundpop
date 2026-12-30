import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function Sheet({ open, onClose, title, subtitle, children, footer }: SheetProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1B1A17]/35 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[430px] max-h-[88dvh] flex flex-col bg-[#FCFBF9] border-t border-x border-[#CCC7BE] rounded-t-2xl animate-sheet-up">
        <div className="pt-2.5 pb-1 flex justify-center shrink-0">
          <span className="w-10 h-1 bg-[#CCC7BE] rounded-full" aria-hidden="true" />
        </div>

        <div className="flex items-start justify-between gap-4 px-4 pt-2 pb-3 border-b border-[#E2DFD9] shrink-0">
          <div className="min-w-0">
            <h2 className="text-[17px] font-semibold tracking-tight text-[#1B1A17] truncate">
              {title}
            </h2>
            {subtitle ? (
              <p className="text-xs text-[#68645D] mt-0.5 truncate">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 flex items-center justify-center text-[#68645D] hover:text-[#1B1A17] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5 stroke-[1.6]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">{children}</div>

        {footer ? (
          <div className="border-t border-[#E2DFD9] px-4 py-3 pb-safe bg-[#FCFBF9] shrink-0">
            {footer}
          </div>
        ) : (
          <div className="pb-safe shrink-0" />
        )}
      </div>
    </div>
  );
}

export const inputCls =
  'w-full min-h-[44px] bg-transparent border-b border-[#CCC7BE] focus:border-[#8F5A1B] focus:outline-none text-[15px] text-[#1B1A17] placeholder:text-[#8E8980] py-2 transition-colors rounded-none';

export const labelCls = 'block text-xs font-medium text-[#68645D] mb-1';

export const hairlineBtnCls =
  'min-h-[44px] px-4 border border-[#CCC7BE] active:border-[#1B1A17] hover:border-[#1B1A17] text-sm font-medium text-[#1B1A17] transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed';

export const inkActionBtnCls =
  'min-h-[44px] px-5 border border-[#1B1A17] bg-[#1B1A17] text-[#FCFBF9] active:bg-[#33312C] hover:bg-[#33312C] text-sm font-medium transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed';
