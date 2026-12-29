import { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORY_INFO, DAYS, LANDMARK_BY_ID, MAP_DAYS, STAMPS, itemKey, type TripDay } from '../data/itinerary';
import { factsForPlaces } from '../data/sfFacts';
import { landmarkMapsUrl } from '../lib/maps';
import { dayPlanWhatsAppUrl } from '../lib/share';
import Sheet from './Sheet';
import StampArt from './StampArt';
import SurpriseCard from './SurpriseCard';
import { CoupleAvatar } from './CoupleAvatar';

interface Props {
  day: TripDay | null;
  focusPlace?: string | null;
  isVisited: (key: string) => boolean;
  onToggleVisited: (key: string, el: Element | null) => void;
  onClose: () => void;
  onNavigate: (date: string) => void;
  onShowOnMap: (date: string) => void;
}

/** Rich day detail: full schedule, SF history toggles, Ojo tip, who's joining, stamps, WhatsApp day share, and Google Maps. */
export default function DayDetailDrawer({ day, focusPlace, isVisited, onToggleVisited, onClose, onNavigate, onShowOnMap }: Props) {
  const listRef = useRef<HTMLOListElement>(null);
  const [openFacts, setOpenFacts] = useState<Record<string, boolean>>({});

  // Keys of stops on this day that have at least one SF historical fact.
  const factStopKeys = useMemo(() => {
    if (!day) return [];
    return day.schedule
      .map((s, i) => (factsForPlaces(s.places).length > 0 ? itemKey(day.date, i) : null))
      .filter((k): k is string => k !== null);
  }, [day]);

  useEffect(() => {
    if (!day) {
      setOpenFacts({});
      return;
    }
    const next: Record<string, boolean> = {};
    if (focusPlace) {
      day.schedule.forEach((s, i) => {
        if (s.places?.includes(focusPlace) && factsForPlaces(s.places).length > 0) {
          next[itemKey(day.date, i)] = true;
        }
      });
    }
    setOpenFacts(next);
  }, [day?.date, focusPlace, day]);

  useEffect(() => {
    if (!day || !focusPlace) return;
    const t = window.setTimeout(() => {
      const el = listRef.current?.querySelector<HTMLElement>(`[data-places~="${focusPlace}"]`);
      if (el) {
        el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        el.classList.add('flash');
        window.setTimeout(() => el.classList.remove('flash'), 1600);
      }
    }, 250);
    return () => window.clearTimeout(t);
  }, [day, focusPlace]);

  if (!day) return <Sheet open={false} onClose={onClose} labelledBy="day-title" header={null}>{null}</Sheet>;

  const navList = day.isExtra ? MAP_DAYS : DAYS;
  const idx = navList.findIndex((d) => d.date === day.date);
  const prev = navList[idx - 1];
  const next = navList[idx + 1];
  const cat = CATEGORY_INFO[day.category];
  const dayStamps = day.schedule
    .map((s, i) => (s.stamp ? { idx: i, stamp: STAMPS.find((st) => st.id === s.stamp)! } : null))
    .filter((x): x is { idx: number; stamp: (typeof STAMPS)[number] } => x !== null);

  const allFactsOpen = factStopKeys.length > 0 && factStopKeys.every((k) => openFacts[k]);
  const toggleAllFacts = () => {
    const target = !allFactsOpen;
    const nextState: Record<string, boolean> = {};
    if (target) {
      for (const k of factStopKeys) nextState[k] = true;
    }
    setOpenFacts(nextState);
  };

  return (
    <Sheet
      open
      onClose={onClose}
      labelledBy="day-title"
      accent={cat.color}
      className={`day-sheet cat-${day.category}`}
      testId="day-drawer"
      header={
        <div className="sheet-head">
          <div>
            <p className="sheet-kicker">
              {day.isExtra ? '⚡ Plan Extra · Combo Sol' : `Día ${idx + 1} de ${DAYS.length}`} ·{' '}
              <span className={`cat-chip cat-${day.category}`}>
                {cat.emoji} {cat.label}
              </span>
            </p>
            <h2 id="day-title">
              <span className="day-title-date">{day.label}</span> — {day.title}
            </h2>
            {day.badge && <span className="badge-gold">💛 {day.badge}</span>}
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar" data-autofocus>
            ✕
          </button>
        </div>
      }
      footer={
        <nav className="day-nav" aria-label="Cambiar de día">
          <button type="button" className="btn btn-ghost" disabled={!prev} onClick={() => prev && onNavigate(prev.date)}>
            ◀ <span className="hide-xs">{prev?.short ?? ''}</span>
          </button>
          <button type="button" className="btn btn-green" onClick={() => onShowOnMap(day.date)}>
            Ver en el mapa 🗺️
          </button>
          <button type="button" className="btn btn-ghost" disabled={!next} onClick={() => next && onNavigate(next.date)}>
            <span className="hide-xs">{next?.short ?? ''}</span> ▶
          </button>
        </nav>
      }
    >
      <div className="day-meta-row">
        <p className="quienes">
          <span aria-hidden>👨‍👩‍👧‍👦</span> <strong>¿Quiénes van?</strong> {day.quienes}
        </p>
        <div className="day-meta-actions">
          {factStopKeys.length > 0 && (
            <button
              type="button"
              className={`btn btn-sm btn-ghost ${allFactsOpen ? 'is-active-fact' : ''}`}
              aria-pressed={allFactsOpen}
              onClick={toggleAllFacts}
              data-testid="toggle-all-facts"
            >
              📖 {allFactsOpen ? 'Ocultar historias' : 'Historias'}
            </button>
          )}
          <a
            className="btn btn-sm btn-whatsapp"
            href={dayPlanWhatsAppUrl(day)}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="share-day-wa"
          >
            📲 Enviar día
          </a>
        </div>
      </div>

      <ol className="timeline" ref={listRef}>
        {day.schedule.map((s, i) => {
          const key = itemKey(day.date, i);
          const visited = isVisited(key);
          const stopFacts = factsForPlaces(s.places);
          return (
            <li key={key} className={`stop ${visited ? 'is-visited' : ''}`} data-places={(s.places ?? []).join(' ')}>
              <span className="stop-time">{s.time}</span>
              <div className="stop-body">
                <p className="stop-text">{s.text}</p>
                {s.transport && (
                  <p className={`stop-transport is-${s.transport.mode}`} data-testid={`transport-${key}`}>
                    {s.transport.label}
                  </p>
                )}
                {s.note && <p className="stop-note">📝 {s.note}</p>}
                {s.surprise && <SurpriseCard />}
                <div className="stop-actions">
                  {(s.places ?? []).map((pid) => {
                    const l = LANDMARK_BY_ID[pid];
                    const url = landmarkMapsUrl(l);
                    const multi = (s.places?.length ?? 0) > 1;
                    if (!url)
                      return (
                        <span key={pid} className="btn btn-sm btn-ghost is-static">
                          📍 {l.name} · {l.address}
                        </span>
                      );
                    return (
                      <a
                        key={pid}
                        className="btn btn-sm btn-maps"
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Abrir ${l.name} en Google Maps`}
                        data-testid={`maps-${pid}`}
                      >
                        📍 {multi ? l.name.split(' · ')[0] : 'Abrir en Google Maps'}
                      </a>
                    );
                  })}
                  <button
                    type="button"
                    className={`btn btn-sm visit-btn ${visited ? 'on' : ''}`}
                    aria-pressed={visited}
                    onClick={(e) => onToggleVisited(key, e.currentTarget)}
                  >
                    {visited ? '✅ ¡Visitado!' : '🔖 Marcar visitado'}
                  </button>
                </div>

                {stopFacts.length > 0 && (
                  <details
                    className="stop-fact"
                    open={Boolean(openFacts[key])}
                    data-testid={`stop-fact-${key}`}
                    onToggle={(e) => {
                      const isOpen = (e.currentTarget as HTMLDetailsElement).open;
                      setOpenFacts((curr) => (Boolean(curr[key]) === isOpen ? curr : { ...curr, [key]: isOpen }));
                    }}
                  >
                    <summary>
                      <span aria-hidden>📖</span>{' '}
                      {stopFacts.length > 1 ? `¿Sabías que…? (${stopFacts.length} lugares)` : '¿Sabías que…?'}
                    </summary>
                    <div className="stop-fact-body">
                      {stopFacts.map((f) => (
                        <p key={f.landmarkId}>
                          {stopFacts.length > 1 && (
                            <strong>
                              {f.emoji} {f.shortName}:{' '}
                            </strong>
                          )}
                          {f.fact}
                        </p>
                      ))}
                    </div>
                  </details>
                )}

                {visited && (
                  <span className="rubber-stamp" aria-hidden>
                    ¡Visitado!
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {day.ojo && (
        <aside className="ojo">
          <strong>👀 Ojo:</strong> {day.ojo}
        </aside>
      )}

      {dayStamps.map(({ idx: sIdx, stamp }) => (
        <button
          key={stamp.id}
          type="button"
          className="day-stamp"
          onClick={(e) => onToggleVisited(itemKey(day.date, sIdx), e.currentTarget)}
          aria-label={`Sello del pasaporte: ${stamp.name}`}
        >
          <StampArt stamp={stamp} stamped={isVisited(itemKey(day.date, sIdx))} />
          <span>
            <strong>🛂 Sello del día: {stamp.name}</strong>
            <small>{isVisited(itemKey(day.date, sIdx)) ? '¡Ya está en su pasaporte! 🎉' : 'Tócalo cuando lo vivan'}</small>
          </span>
        </button>
      ))}

      {day.finalMessage && (
        <div className="farewell">
          <CoupleAvatar size={84} />
          <p>{day.finalMessage}</p>
        </div>
      )}
    </Sheet>
  );
}
