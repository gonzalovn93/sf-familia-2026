import { useEffect, useId, useRef, useState } from 'react';
import { FAMILY, GOLDEN_RULE, SEASON, TRIP_TITLE } from '../data/itinerary';
import { usePhoto } from '../lib/photo';

/** Illustrated cartoon of Gonza & Anita (used when no photo is available). */
export function CoupleCartoon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label="Dibujo de Gonza y Anita">
      <CartoonShapes />
    </svg>
  );
}

function CartoonShapes() {
  return (
    <g>
      <circle cx="50" cy="50" r="50" fill="#F6E3B4" />
      <circle cx="50" cy="50" r="44" fill="#FBEFD3" />
      {/* Anita's long hair (behind) */}
      <path d="M48 46 C48 24 82 22 82 46 L84 84 C76 90 58 90 50 84 Z" fill="#6B4026" />
      {/* Gonza */}
      <circle cx="36" cy="54" r="16" fill="#D9A07A" />
      <path d="M20 50 C19 34 50 30 52 46 C46 40 34 40 28 44 C25 46 22 49 20 50 Z" fill="#2B211C" />
      <circle cx="31" cy="55" r="1.8" fill="#2B211C" />
      <circle cx="41" cy="55" r="1.8" fill="#2B211C" />
      <path d="M30 61 Q36 67 42 61" stroke="#2B211C" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="27" cy="60" r="2.6" fill="#E88B7A" opacity=".55" />
      <circle cx="45" cy="60" r="2.6" fill="#E88B7A" opacity=".55" />
      <path d="M22 72 C26 80 46 80 50 72 L54 96 L18 96 Z" fill="#2E3B4E" />
      {/* Anita */}
      <circle cx="65" cy="55" r="15" fill="#E9B993" />
      <path d="M50 52 C50 36 80 34 80 52 C74 44 60 42 50 52 Z" fill="#7A4A2C" />
      <circle cx="60" cy="56" r="1.7" fill="#2B211C" />
      <circle cx="70" cy="56" r="1.7" fill="#2B211C" />
      <path d="M59 62 Q65 68 71 62" stroke="#2B211C" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="56" cy="61" r="2.4" fill="#E88B7A" opacity=".6" />
      <circle cx="74" cy="61" r="2.4" fill="#E88B7A" opacity=".6" />
      <path d="M50 74 C55 80 76 80 80 74 L84 96 L48 96 Z" fill="#F4F0E6" />
      <path d="M54 82 l4 3 l-4 3 M62 82 l4 3 l-4 3 M70 82 l4 3 l-4 3" stroke="#2B211C" strokeWidth="1.3" fill="none" />
      {/* Heart */}
      <path d="M50 22 c-3-5-10-3-9 2 c1 4 9 8 9 8 s8-4 9-8 c1-5-6-7-9-2z" fill="#C0392B" />
    </g>
  );
}

/** Circular gold-bordered "pin" avatar with the couple's photo or cartoon. */
export function CoupleAvatar({ size = 56, pin = false, className = '' }: { size?: number; pin?: boolean; className?: string }) {
  const { src } = usePhoto();
  return (
    <span className={`couple-avatar ${pin ? 'is-pin' : ''} ${className}`} style={{ width: size, height: size }}>
      {src ? <img src={src} alt="Gonza y Anita" draggable={false} /> : <CoupleCartoon />}
    </span>
  );
}

/** Couple face for use INSIDE an SVG (map home star, vehicles). */
export function CoupleFaceSvg({ r, cx = 0, cy = 0, ring = '#D9A441', ringWidth }: { r: number; cx?: number; cy?: number; ring?: string; ringWidth?: number }) {
  const { src } = usePhoto();
  const id = 'cf' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const rw = ringWidth ?? r * 0.18;
  return (
    <g>
      <clipPath id={id}>
        <circle cx={cx} cy={cy} r={r} />
      </clipPath>
      <circle cx={cx} cy={cy} r={r + rw / 2} fill="#FDF8EF" />
      {src ? (
        <image href={src} x={cx - r} y={cy - r} width={r * 2} height={r * 2} clipPath={`url(#${id})`} preserveAspectRatio="xMidYMid slice" />
      ) : (
        <g clipPath={`url(#${id})`}>
          <svg x={cx - r} y={cy - r} width={r * 2} height={r * 2} viewBox="0 0 100 100">
            <CartoonShapes />
          </svg>
        </g>
      )}
      <circle cx={cx} cy={cy} r={r + rw / 2} fill="none" stroke={ring} strokeWidth={rw} />
    </g>
  );
}

/** Header avatar + postcard popover with welcome note, Regla de oro, and photo swap. */
export function AvatarWithMenu({ size = 36, pulse = false }: { size?: number; pulse?: boolean }) {
  const { isCustom, setFromFile, reset } = usePhoto();
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="avatar-menu" ref={boxRef}>
      <button
        type="button"
        className={`avatar-btn ${pulse ? 'is-pulsing' : ''}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Bienvenida y foto de Gonza y Anita"
        data-testid="avatar-btn"
        onClick={() => setOpen((o) => !o)}
      >
        <CoupleAvatar size={size} />
        <span className="avatar-camera" aria-hidden>
          ✨
        </span>
      </button>
      {open && (
        <div className="avatar-pop" role="dialog" aria-label="Postal de bienvenida">
          <div className="avatar-pop-head">
            <CoupleAvatar size={48} />
            <div>
              <p className="avatar-pop-kicker">{SEASON}</p>
              <strong className="avatar-pop-heading">{TRIP_TITLE} 🎄</strong>
              <p className="avatar-pop-sub">{FAMILY}</p>
            </div>
          </div>
          <p className="avatar-pop-rule">
            <span aria-hidden>✨</span> <strong>Regla de oro:</strong> {GOLDEN_RULE}
          </p>
          <p className="avatar-pop-title">Con cariño, Gonza y Anita 💛</p>
          <div className="avatar-pop-actions">
            <button type="button" className="btn btn-gold btn-sm" onClick={() => fileRef.current?.click()}>
              📷 Cambiar foto
            </button>
            {isCustom && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  reset();
                  setMsg('Volvimos a la foto original');
                }}
              >
                ↩️ Original
              </button>
            )}
          </div>
          {msg && <p className="avatar-pop-msg">{msg}</p>}
        </div>
      )}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        data-testid="photo-input"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (!f) return;
          try {
            await setFromFile(f);
            setMsg('¡Listo! Foto nueva 📸');
          } catch {
            setMsg('Uy, no pudimos usar esa foto. Prueba con otra.');
          }
        }}
      />
    </div>
  );
}
