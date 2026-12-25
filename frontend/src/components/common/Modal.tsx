import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  title,
  onClose,
  children,
  maxWidthClass = 'max-w-lg',
}) => {
  const titleId=useId();
  const panel=useRef<HTMLDivElement>(null);
  const closeRef=useRef(onClose);closeRef.current=onClose;
  useEffect(()=>{
    if(!open)return;
    const previous=document.activeElement as HTMLElement|null;
    const old=document.body.style.overflow;document.body.style.overflow='hidden';
    const focusables=()=>Array.from(panel.current?.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]')||[]).filter(x=>x.getClientRects().length);
    const t=window.requestAnimationFrame(()=>{(focusables()[0]||panel.current)?.focus();});
    const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){closeRef.current();return;}if(e.key==='Tab'){const a=focusables();if(!a.length){e.preventDefault();return;}const first=a[0],last=a[a.length-1];if(e.shiftKey&&(document.activeElement===first||!panel.current?.contains(document.activeElement))){e.preventDefault();last.focus();}else if(!e.shiftKey&&(document.activeElement===last||!panel.current?.contains(document.activeElement))){e.preventDefault();first.focus();}}};
    window.addEventListener('keydown',key);
    return()=>{window.cancelAnimationFrame(t);window.removeEventListener('keydown',key);document.body.style.overflow=old;previous?.focus();};
  },[open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14243B]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div ref={panel} tabIndex={-1}
        className={`w-full ${maxWidthClass} rounded-xl bg-[#FFFFFF] border border-[#D4E0E9] shadow-2xl overflow-hidden`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#D4E0E9] bg-[#EEF4F8]">
          <h2 id={titleId} className="text-base font-semibold text-[#14243B]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#52657D] hover:text-[#14243B] hover:bg-[#FFFFFF] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 max-h-[70dvh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};
