import { useState } from 'react';
import { SURPRISE_TEXT } from '../data/itinerary';
import { confettiFromElement } from '../lib/confetti';

/** 8 Ene 6:00pm — a mystery gift card that wiggles, pops open and keeps the secret. */
export default function SurpriseCard() {
  const [open, setOpen] = useState(false);
  const [wiggle, setWiggle] = useState(0);
  return (
    <button
      type="button"
      className={`surprise-card ${open ? 'is-open' : ''}`}
      data-testid="surprise-card"
      aria-expanded={open}
      onClick={(e) => {
        setWiggle((w) => w + 1);
        const el = e.currentTarget;
        if (!open) window.setTimeout(() => confettiFromElement(el, 50), 450);
        window.setTimeout(() => setOpen((o) => !o), open ? 0 : 420);
      }}
    >
      <span key={wiggle} className="gift" aria-hidden>
        <svg viewBox="0 0 80 80">
          <g className="gift-lid">
            <path d="M28 18 C18 6 8 16 22 22 Z M52 18 C62 6 72 16 58 22 Z" fill="#D9A441" stroke="#8a6420" strokeWidth="2" />
            <rect x="12" y="20" width="56" height="14" rx="3" fill="#C0392B" stroke="#7d2219" strokeWidth="2" />
            <rect x="36" y="20" width="8" height="14" fill="#D9A441" />
          </g>
          <rect x="16" y="34" width="48" height="36" rx="3" fill="#B83A2E" stroke="#7d2219" strokeWidth="2" />
          <rect x="36" y="34" width="8" height="36" fill="#D9A441" />
          <text x="40" y="60" textAnchor="middle" fontSize="14" fill="#FDF8EF" fontWeight="800">?</text>
        </svg>
        <span className="sparkle s1">✦</span>
        <span className="sparkle s2">✧</span>
        <span className="sparkle s3">✦</span>
      </span>
      <span className="surprise-text">
        {open ? (
          <strong>{SURPRISE_TEXT}</strong>
        ) : (
          <>
            <strong>Tarjeta misteriosa</strong>
            <small>Tócala si te animas… 🎁</small>
          </>
        )}
      </span>
    </button>
  );
}
