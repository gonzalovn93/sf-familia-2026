import { useState } from 'react';
import { DAY_BY_DATE, FAMILY, STAMPS, stampItemKey } from '../data/itinerary';
import type { SyncStatus } from '../lib/familySync';
import { passportWhatsAppUrl } from '../lib/share';
import StampArt from './StampArt';

interface Props {
  isVisited: (key: string) => boolean;
  onToggle: (key: string, el: Element | null) => void;
  onOpenDay: (date: string) => void;
  syncStatus: SyncStatus;
}

function passportSyncLabel(status: SyncStatus): string {
  if (status === 'synced') return '☁️ Pasaporte familiar compartido en vivo · los 6 celulares';
  if (status === 'syncing') return '🔄 Sincronizando sellos con toda la familia…';
  if (status === 'offline') return '📴 Guardado sin señal · se sincroniza al volver internet';
  return '🛂 Sellos guardados en este dispositivo';
}

/** 🛂 Pasaporte SF — 15 collectible stamps shared across the whole family, with confetti pop. */
export default function PassportView({ isVisited, onToggle, onOpenDay, syncStatus }: Props) {
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const stampedList = STAMPS.filter((s) => isVisited(stampItemKey(s.id)));
  const count = stampedList.length;
  const all = count === STAMPS.length;

  return (
    <section className="passport-view page" aria-label="Pasaporte SF">
      <div className="passport-cover">
        <div className="pc-seal" aria-hidden>
          <svg viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="46" fill="none" stroke="#D9A441" strokeWidth="3" />
            <circle cx="50" cy="50" r="38" fill="none" stroke="#D9A441" strokeWidth="1.2" strokeDasharray="2 3" />
            <path d="M22,62 L78,62 M30,62 L30,40 M70,62 L70,40 M22,48 Q50,20 78,48" stroke="#D9A441" strokeWidth="3" fill="none" />
            <text x="50" y="80" textAnchor="middle" fontSize="9" fill="#D9A441" fontWeight="800">SF · 2026/27</text>
          </svg>
        </div>
        <div className="pc-body">
          <p className="pc-kicker">Pasaporte SF · Compartido</p>
          <h2>{FAMILY}</h2>
          <p className="pc-sub">Toquen cada sello cuando lo vivan juntos ✨</p>
        </div>
      </div>

      <div className="passport-toolbar">
        <p className={`sync-pill is-${syncStatus}`} data-testid="passport-sync-status">
          {passportSyncLabel(syncStatus)}
        </p>
        <a
          className="btn btn-sm btn-whatsapp"
          href={passportWhatsAppUrl(stampedList.map((s) => s.name), STAMPS.length)}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="share-passport-wa"
        >
          📲 Compartir en WhatsApp
        </a>
      </div>

      <div className="passport-progress" aria-live="polite" data-testid="passport-count">
        <div className="progress">
          <div className="progress-bar" style={{ width: `${(count / STAMPS.length) * 100}%` }} />
          <span>
            {count} de {STAMPS.length} sellos {count > 0 ? '🎉' : ''}
          </span>
        </div>
      </div>

      {all && (
        <div className="passport-complete">
          🏆 ¡Pasaporte completo! Son oficialmente expertos en San Francisco. ¡Los queremos!
        </div>
      )}

      <div className="stamp-grid">
        {STAMPS.map((s, i) => {
          const key = stampItemKey(s.id);
          const on = isVisited(key);
          const day = DAY_BY_DATE[s.date];
          return (
            <div key={s.id} className={`stamp-slot ${on ? 'is-on' : ''}`} style={{ ['--tilt' as string]: `${((i * 37) % 11) - 5}deg` }}>
              <button
                type="button"
                className="stamp-btn"
                aria-pressed={on}
                aria-label={`Sello ${s.name}${on ? ' (ya sellado)' : ''}`}
                data-testid={`stamp-${s.id}`}
                onClick={(e) => {
                  if (on) setConfirmId(s.id);
                  else onToggle(key, e.currentTarget);
                }}
              >
                <StampArt stamp={s} stamped={on} />
                {on && <span className="ink-splash" aria-hidden />}
              </button>
              <p className="stamp-name">{s.name}</p>
              <button type="button" className="link-btn" onClick={() => onOpenDay(s.date)}>
                {day.label}
              </button>
              {confirmId === s.id && (
                <div className="stamp-confirm" role="alertdialog" aria-label="¿Quitar sello?">
                  <p>¿Quitar sello?</p>
                  <div>
                    <button
                      type="button"
                      className="btn btn-sm btn-terra"
                      onClick={(e) => {
                        onToggle(key, e.currentTarget);
                        setConfirmId(null);
                      }}
                    >
                      Sí
                    </button>
                    <button type="button" className="btn btn-sm btn-ghost" onClick={() => setConfirmId(null)} autoFocus>
                      No
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
