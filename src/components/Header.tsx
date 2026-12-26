import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DAYS, DAY_BY_DATE, FAMILY, GOLDEN_RULE, SEASON, TRIP_TITLE } from '../data/itinerary';
import { factsForDay } from '../data/sfFacts';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { AvatarWithMenu, CoupleAvatar } from './CoupleAvatar';

export type View = 'mapa' | 'calendario' | 'pasaporte';

const TABS: { id: View; icon: string; label: string; long?: string }[] = [
  { id: 'mapa', icon: '🗺️', label: 'Mapa', long: ' Interactivo' },
  { id: 'calendario', icon: '📅', label: 'Calendario' },
  { id: 'pasaporte', icon: '🛂', label: 'Pasaporte' },
];

function Garland() {
  const bulbs = Array.from({ length: 28 }, (_, i) => i);
  const colors = ['#C0392B', '#D9A441', '#2E7D5B', '#FDF8EF', '#3A6FD8'];
  const wire = bulbs.map((i) => `Q${i * 36 + 18},13 ${i * 36 + 36},2`).join(' ');
  return (
    <svg className="garland" viewBox="0 0 1008 24" preserveAspectRatio="xMidYMin slice" aria-hidden>
      <path d={`M0,2 ${wire}`} stroke="#0B2A22" strokeWidth="1.5" fill="none" />
      {bulbs.map((i) => (
        <g key={i} className="bulb" style={{ animationDelay: `${(i % 7) * 0.35}s` }} transform={`translate(${i * 36 + 18},8)`}>
          <rect x="-2" y="-1" width="4" height="3.6" rx="1" fill="#6b5a3a" />
          <path d="M0,2.6 C4.6,5.4 4.6,13.6 0,16.4 C-4.6,13.6 -4.6,5.4 0,2.6Z" fill={colors[i % colors.length]} />
          <ellipse cx="-1.2" cy="8.2" rx="1" ry="2.2" fill="#fff" opacity=".55" />
        </g>
      ))}
    </svg>
  );
}

function shouldShowInitialIntro(): boolean {
  if (typeof window === 'undefined') return false;
  const param = new URLSearchParams(window.location.search).get('intro');
  if (param === '0') return false;
  if (param === '1') return true;
  try {
    return sessionStorage.getItem('sfv-intro-seen') !== '1';
  } catch {
    return false;
  }
}

interface Props {
  view: View;
  onView: (v: View) => void;
  large: boolean;
  onLarge: (large: boolean) => void;
  onOpenShare: () => void;
  activeDate: string;
  onOpenDay: (date: string, focus?: string | null) => void;
}

export default function Header({ view, onView, large, onLarge, onOpenShare, activeDate, onOpenDay }: Props) {
  const [introState, setIntroState] = useState<'visible' | 'tucking' | 'gone'>(() =>
    shouldShowInitialIntro() ? 'visible' : 'gone',
  );
  const [avatarPulse, setAvatarPulse] = useState(false);
  const [revealRow, setRevealRow] = useState(true);
  const [factOpen, setFactOpen] = useState(false);
  const [factIdx, setFactIdx] = useState(0);
  const [seenFactDate, setSeenFactDate] = useLocalStorage<string>('sfv-fact-seen', '');

  const factBtnRef = useRef<HTMLButtonElement>(null);
  const factPopRef = useRef<HTMLDivElement>(null);

  const activeDay = DAY_BY_DATE[activeDate] ?? DAYS[0];
  const dayFacts = useMemo(() => factsForDay(activeDay), [activeDay]);
  const currentFact = dayFacts[factIdx % Math.max(1, dayFacts.length)] ?? null;
  const hasUnreadFact = seenFactDate !== activeDay.date;

  useEffect(() => {
    setFactIdx(0);
  }, [activeDay.date]);

  const dismissIntro = useCallback(() => {
    setIntroState((prev) => {
      if (prev !== 'visible') return prev;
      setAvatarPulse(true);
      return 'tucking';
    });
  }, []);

  useEffect(() => {
    if (introState !== 'visible') return;
    try {
      sessionStorage.setItem('sfv-intro-seen', '1');
    } catch {
      /* ignore private storage errors */
    }
    const autoTimer = window.setTimeout(dismissIntro, 2800);
    const onInteract = () => dismissIntro();
    window.addEventListener('pointerdown', onInteract, { passive: true });
    window.addEventListener('wheel', onInteract, { passive: true });
    window.addEventListener('scroll', onInteract, { passive: true });
    window.addEventListener('keydown', onInteract);
    return () => {
      window.clearTimeout(autoTimer);
      window.removeEventListener('pointerdown', onInteract);
      window.removeEventListener('wheel', onInteract);
      window.removeEventListener('scroll', onInteract);
      window.removeEventListener('keydown', onInteract);
    };
  }, [introState, dismissIntro]);

  useEffect(() => {
    if (introState !== 'tucking') return;
    const doneTimer = window.setTimeout(() => setIntroState('gone'), 360);
    const pulseTimer = window.setTimeout(() => setAvatarPulse(false), 1200);
    return () => {
      window.clearTimeout(doneTimer);
      window.clearTimeout(pulseTimer);
    };
  }, [introState]);

  useEffect(() => {
    if (!factOpen) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (factPopRef.current?.contains(target) || factBtnRef.current?.contains(target)) return;
      setFactOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFactOpen(false);
    };
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [factOpen]);

  // On scrollable pages (Calendario / Pasaporte), let Row 1 slide away while scrolling down
  // and reappear immediately on any upward scroll.
  useEffect(() => {
    if (view === 'mapa') {
      setRevealRow(true);
      return;
    }
    let lastY = window.scrollY;
    const onScroll = () => {
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const y = Math.max(0, Math.min(window.scrollY, maxScroll));
      if (y <= 24) {
        setRevealRow(true);
      } else if (y > lastY + 4 && y > 52) {
        setRevealRow(false);
      } else if (y < lastY - 6) {
        setRevealRow(true);
      }
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [view]);

  const toggleFactPop = () => {
    setFactOpen((prev) => {
      const next = !prev;
      if (next) setSeenFactDate(activeDay.date);
      return next;
    });
  };

  return (
    <header className={`app-header ${view !== 'mapa' && !revealRow ? 'is-compact' : ''}`} data-testid="app-header">
      <div className="festive-edge" aria-hidden />
      <div className="header-row">
        <AvatarWithMenu size={36} pulse={avatarPulse} />
        <div className="titles">
          <h1 aria-label={TRIP_TITLE}>
            San Francisco <span aria-hidden>🌉</span>
          </h1>
          <p className="subtitle">26 Dic – 10 Ene · En familia</p>
        </div>
        <div className="header-controls">
          {currentFact && (
            <button
              ref={factBtnRef}
              type="button"
              className={`fact-pill ${factOpen ? 'is-open' : ''}`}
              onClick={toggleFactPop}
              aria-haspopup="dialog"
              aria-expanded={factOpen}
              aria-label={`Historia de San Francisco para ${activeDay.label}`}
              data-testid="daily-fact-btn"
            >
              <span aria-hidden>💡</span>
              <span className="fact-pill-label">Historia</span>
              {hasUnreadFact && <span className="fact-dot" data-testid="daily-fact-dot" aria-hidden />}
            </button>
          )}
          <button
            type="button"
            className="share-pill"
            onClick={onOpenShare}
            aria-label="Compartir guía y código QR"
            data-testid="open-share-btn"
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.6" y1="13.5" x2="15.4" y2="17.5" />
              <line x1="15.4" y1="6.5" x2="8.6" y2="10.5" />
            </svg>
            <span className="share-pill-label">Compartir</span>
          </button>
          <div className="text-toggle" role="group" aria-label="Tamaño de letra">
            <button type="button" aria-pressed={!large} onClick={() => onLarge(false)} aria-label="Letra normal">
              A
            </button>
            <button type="button" aria-pressed={large} onClick={() => onLarge(true)} aria-label="Letra grande" className="big">
              A+
            </button>
          </div>
        </div>
      </div>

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

      {factOpen && currentFact && (
        <div
          ref={factPopRef}
          className="daily-fact-pop"
          role="dialog"
          aria-label={`Dato curioso de ${activeDay.label}`}
          data-testid="daily-fact-pop"
        >
          <div className="dfp-head">
            <div>
              <p className="dfp-kicker">
                💡 ¿Sabías que…? · {activeDay.label}
              </p>
              <strong className="dfp-title">
                <span aria-hidden>{currentFact.emoji}</span> {currentFact.name}
              </strong>
            </div>
            <button type="button" className="icon-btn dfp-close" onClick={() => setFactOpen(false)} aria-label="Cerrar dato curioso">
              ✕
            </button>
          </div>
          <p className="dfp-body">{currentFact.fact}</p>
          <div className="dfp-foot">
            {dayFacts.length > 1 ? (
              <div className="dfp-pager" role="group" aria-label="Más lugares de este día">
                <button
                  type="button"
                  className="dfp-step"
                  onClick={() => setFactIdx((i) => (i - 1 + dayFacts.length) % dayFacts.length)}
                  aria-label="Dato anterior"
                  data-testid="daily-fact-prev"
                >
                  ◀
                </button>
                <span className="dfp-count" data-testid="daily-fact-count">
                  {(factIdx % dayFacts.length) + 1} de {dayFacts.length}
                </span>
                <button
                  type="button"
                  className="dfp-step"
                  onClick={() => setFactIdx((i) => (i + 1) % dayFacts.length)}
                  aria-label="Siguiente dato"
                  data-testid="daily-fact-next"
                >
                  ▶
                </button>
              </div>
            ) : (
              <span />
            )}
            <button
              type="button"
              className="btn btn-gold btn-sm"
              data-testid="daily-fact-open-day"
              onClick={() => {
                setFactOpen(false);
                onOpenDay(activeDay.date, currentFact.landmarkId);
              }}
            >
              Ver en el día 📋
            </button>
          </div>
        </div>
      )}

      {introState !== 'gone' && !factOpen && (
        <aside
          className={`intro-postcard ${introState === 'tucking' ? 'is-tucking' : ''}`}
          aria-label="Postal de bienvenida"
          data-testid="intro-postcard"
        >
          <Garland />
          <div className="intro-postcard-body">
            <CoupleAvatar size={46} />
            <div className="intro-postcard-copy">
              <p className="intro-kicker">
                {FAMILY} · {SEASON}
              </p>
              <p className="intro-heading">🎄 {TRIP_TITLE}</p>
              <p className="intro-rule">
                <span aria-hidden>✨</span> <strong>Regla de oro:</strong> {GOLDEN_RULE}
              </p>
            </div>
            <button
              type="button"
              className="intro-close"
              onClick={dismissIntro}
              aria-label="Cerrar postal de bienvenida"
            >
              ✕
            </button>
          </div>
        </aside>
      )}
    </header>
  );
}
