import { useEffect, useRef, useState, type ReactNode } from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  accent?: string;
  className?: string;
  header: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  testId?: string;
}

/**
 * Shared drawer: bottom sheet on phones (drag the handle down to close),
 * right-side panel on tablets/desktop. Esc closes, focus is trapped inside.
 */
export default function Sheet({ open, onClose, labelledBy, accent = '#144237', className = '', header, footer, children, testId }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [dragY, setDragY] = useState(0);
  const drag = useRef<{ startY: number; id: number } | null>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const t = window.setTimeout(() => panelRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
      if (e.key === 'Tab' && panelRef.current) {
        const f = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])'),
        ).filter((el) => el.offsetParent !== null);
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
      prev?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  useEffect(() => {
    if (open) bodyRef.current?.scrollTo({ top: 0 });
  }, [open, labelledBy]);

  if (!open) return null;

  const isPhone = () => window.matchMedia('(max-width: 899px)').matches;

  return (
    <div className="sheet-root" data-testid={testId}>
      <div className="sheet-backdrop" onClick={onClose} aria-hidden />
      <div
        ref={panelRef}
        className={`sheet ${className}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        style={{ ['--accent' as string]: accent, transform: dragY ? `translateY(${dragY}px)` : undefined }}
      >
        <div
          className="sheet-grab"
          onPointerDown={(e) => {
            if (!isPhone() || (e.target as HTMLElement).closest('button, a')) return;
            drag.current = { startY: e.clientY, id: e.pointerId };
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (drag.current?.id === e.pointerId) setDragY(Math.max(0, e.clientY - drag.current.startY));
          }}
          onPointerUp={(e) => {
            if (drag.current?.id !== e.pointerId) return;
            drag.current = null;
            if (dragY > 110) onClose();
            setDragY(0);
          }}
          onPointerCancel={() => {
            drag.current = null;
            setDragY(0);
          }}
        >
          <span className="sheet-handle" aria-hidden />
          {header}
        </div>
        <div className="sheet-body" ref={bodyRef}>
          {children}
        </div>
        {footer && <div className="sheet-footer">{footer}</div>}
      </div>
    </div>
  );
}
