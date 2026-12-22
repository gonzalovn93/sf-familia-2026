import { FAMILY, GOLDEN_RULE, SEASON, TRIP_TITLE } from '../data/itinerary';
import { AvatarWithMenu } from './CoupleAvatar';

export type View = 'mapa' | 'calendario' | 'pasaporte';

const TABS: { id: View; icon: string; label: string; long?: string }[] = [
  { id: 'mapa', icon: '🗺️', label: 'Mapa', long: ' Interactivo' },
  { id: 'calendario', icon: '📅', label: 'Calendario' },
  { id: 'pasaporte', icon: '🛂', label: 'Pasaporte' },
];

function Garland() {
  const bulbs = Array.from({ length: 52 }, (_, i) => i);
  const colors = ['#C0392B', '#D9A441', '#2E7D5B', '#FDF8EF', '#3A6FD8'];
  const wire = bulbs.map((i) => `Q${i * 36 + 18},14 ${i * 36 + 36},2`).join(' ');
  return (
    <svg className="garland" viewBox="0 0 1872 28" preserveAspectRatio="xMidYMin slice" aria-hidden>
      <path d={`M0,2 ${wire}`} stroke="#0B2A22" strokeWidth="1.6" fill="none" />
      {bulbs.map((i) => (
        <g key={i} className="bulb" style={{ animationDelay: `${(i % 7) * 0.35}s` }} transform={`translate(${i * 36 + 18},9)`}>
          <rect x="-2.2" y="-1" width="4.4" height="4" rx="1" fill="#6b5a3a" />
          <path d="M0,3 C5,6 5,15 0,18 C-5,15 -5,6 0,3Z" fill={colors[i % colors.length]} />
          <ellipse cx="-1.4" cy="9" rx="1.1" ry="2.6" fill="#fff" opacity=".55" />
        </g>
      ))}
    </svg>
  );
}

interface Props {
  view: View;
  onView: (v: View) => void;
  large: boolean;
  onLarge: (large: boolean) => void;
}

export default function Header({ view, onView, large, onLarge }: Props) {
  return (
    <header className="app-header">
      <Garland />
      <div className="header-row">
        <AvatarWithMenu />
        <div className="titles">
          <h1>
            {TRIP_TITLE} <span aria-hidden>🌉</span>
          </h1>
          <p className="subtitle">
            {FAMILY} · <span className="nowrap">{SEASON}</span>
          </p>
        </div>
        <div className="text-toggle" role="group" aria-label="Tamaño de letra">
          <button type="button" aria-pressed={!large} onClick={() => onLarge(false)} aria-label="Letra normal">
            A
          </button>
          <button type="button" aria-pressed={large} onClick={() => onLarge(true)} aria-label="Letra grande" className="big">
            A+
          </button>
        </div>
      </div>
      <p className="golden-rule">
        <span aria-hidden>✨</span> <strong>Regla de oro:</strong> {GOLDEN_RULE}
      </p>
      <nav
        className="view-switch"
        role="tablist"
        aria-label="Vistas"
        onKeyDown={(e) => {
          const i = TABS.findIndex((t) => t.id === view);
          if (e.key === 'ArrowRight') onView(TABS[(i + 1) % TABS.length].id);
          if (e.key === 'ArrowLeft') onView(TABS[(i + TABS.length - 1) % TABS.length].id);
        }}
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={view === t.id}
            tabIndex={view === t.id ? 0 : -1}
            className={view === t.id ? 'active' : ''}
            onClick={() => onView(t.id)}
          >
            <span aria-hidden>{t.icon}</span> {t.label}
            {t.long && <span className="long">{t.long}</span>}
          </button>
        ))}
      </nav>
    </header>
  );
}
