import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import {
  CATEGORY_INFO,
  DAYS,
  DAY_BY_DATE,
  GOLDEN_RULE,
  HOME_ADDRESS,
  LANDMARK_BY_ID,
  daysForLandmark,
  pointOf,
  type TripDay,
} from '../data/itinerary';
import { usePanZoom } from '../hooks/usePanZoom';
import { boundsOf } from '../lib/geometry';
import { tripStatus } from '../lib/dates';
import { landmarkMapsUrl } from '../lib/maps';
import { fireConfetti } from '../lib/confetti';
import MapArt, { MAP_H, MAP_W } from './map/MapArt';
import { MapPins, type StopPin } from './map/MapPins';
import RouteLayer from './map/RouteLayer';
import DayStrip from './map/DayStrip';
import { CoupleAvatar } from './CoupleAvatar';

interface Props {
  selectedDate: string | null;
  onSelectDate: (date: string | null) => void;
  onOpenDay: (date: string, focusPlace?: string | null) => void;
  large: boolean;
}

function stopsOf(day: TripDay | null): StopPin[] {
  if (!day) return [];
  const seen = new Set<string>();
  const out: StopPin[] = [];
  for (const id of day.route) {
    if (id === 'home' || !LANDMARK_BY_ID[id] || seen.has(id)) continue;
    seen.add(id);
    out.push({ id, n: out.length + 1 });
  }
  return out;
}

type Popover = { kind: 'home' } | { kind: 'choose'; id: string } | null;

export default function CartoonMapView({ selectedDate, onSelectDate, onOpenDay, large }: Props) {
  const day = selectedDate ? DAY_BY_DATE[selectedDate] : null;
  const stops = useMemo(() => stopsOf(day), [day]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [touring, setTouring] = useState(false);
  const [playKey, setPlayKey] = useState(0);
  const [popover, setPopover] = useState<Popover>(null);
  const tourTimer = useRef(0);
  const cardRef = useRef<HTMLDivElement>(null);
  const status = tripStatus();
  const today = status.phase === 'during' ? status.date : null;

  const stopTour = useCallback(() => {
    window.clearTimeout(tourTimer.current);
    setTouring(false);
  }, []);

  const pz = usePanZoom({ contentW: MAP_W, contentH: MAP_H, onUserGesture: stopTour });
  const kRef = useRef(pz.view.k);
  kRef.current = pz.view.k;

  // --- Camera: fit the selected day's route (or the whole map) --------------
  const fitDay = useCallback(
    (d: TripDay | null, ms?: number) => {
      const { w, h } = pz.size;
      if (!w || !h) return;
      const cardH = cardRef.current?.offsetHeight ?? 72;
      const cardW = cardRef.current?.offsetWidth ?? 0;
      const narrow = w < 700;
      const { fitK } = pz.limits();
      if (!d) {
        // Whole map, leaving room for the compact intro pill so nothing hides under it.
        const fitsBeside = w - cardW - 30 >= h * (MAP_W / MAP_H);
        const pad = fitsBeside || !narrow
          ? { top: 10, bottom: 10, left: fitsBeside ? cardW + 20 : 10, right: 10 }
          : { top: cardH + 10, bottom: 6, left: 4, right: 4 };
        return pz.fitBounds({ minX: 0, minY: 0, maxX: MAP_W, maxY: MAP_H }, pad, { minK: fitK * 0.5, maxK: fitK, ms });
      }
      const pts = d.route.map((id) => pointOf(id)!).filter(Boolean);
      const pad = {
        top: (narrow ? cardH + 10 : 20) + 46,
        bottom: 26,
        left: narrow ? 26 : Math.min(420, cardW + 36),
        right: narrow ? 52 : 76,
      };
      pz.fitBounds(boundsOf(pts), pad, { maxK: fitK * 6.5, ms });
    },
    [pz],
  );

  const sized = pz.size.w > 0;
  const firstFit = useRef(true);
  useEffect(() => {
    if (!sized) return;
    fitDay(day, firstFit.current ? 0 : 850);
    firstFit.current = false;
    setActiveId(null);
    setPlayKey((p) => p + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day, sized, pz.size.w, pz.size.h]);

  useEffect(() => () => window.clearTimeout(tourTimer.current), []);

  // --- Tour ----------------------------------------------------------------
  const startTour = () => {
    setPopover(null);
    setTouring(true);
    const startIdx = day ? DAYS.findIndex((d) => d.date === day.date) : -1;
    const first = DAYS[startIdx >= 0 && startIdx < DAYS.length - 1 ? startIdx : 0];
    if (first.date === selectedDate) setPlayKey((p) => p + 1);
    else onSelectDate(first.date);
  };

  const onRouteDone = useCallback(() => {
    if (!touring || !day) return;
    const idx = DAYS.findIndex((d) => d.date === day.date);
    tourTimer.current = window.setTimeout(() => {
      if (idx >= DAYS.length - 1) {
        setTouring(false);
        onSelectDate(null);
        fireConfetti(undefined, undefined, 140);
      } else onSelectDate(DAYS[idx + 1].date);
    }, 1100);
  }, [touring, day, onSelectDate]);

  // --- Landmark taps (pins or drawings) -----------------------------------
  const handleLandmark = useCallback(
    (id: string) => {
      stopTour();
      if (id === 'home') return setPopover({ kind: 'home' });
      if (day && (day.route.includes(id) || day.schedule.some((s) => s.places?.includes(id)))) {
        setPopover(null);
        return onOpenDay(day.date, id);
      }
      const days = daysForLandmark(id);
      if (days.length === 1) {
        setPopover(null);
        onSelectDate(days[0].date);
        return onOpenDay(days[0].date, id);
      }
      if (days.length > 1) return setPopover({ kind: 'choose', id });
    },
    [day, onOpenDay, onSelectDate, stopTour],
  );

  const onSvgClick = (e: MouseEvent) => {
    const el = (e.target as Element).closest('[data-landmark]');
    if (el) handleLandmark(el.getAttribute('data-landmark')!);
    else setPopover(null);
  };

  const cat = day ? CATEGORY_INFO[day.category] : null;
  const { view } = pz;
  const chooseLm = popover?.kind === 'choose' ? LANDMARK_BY_ID[popover.id] : null;
  const homeUrl = landmarkMapsUrl(LANDMARK_BY_ID.home)!;

  return (
    <section className="map-view" aria-label="Mapa interactivo">
      <div className="map-stage">
        <svg
          ref={pz.svgRef}
          className="map-svg"
          width={pz.size.w}
          height={pz.size.h}
          viewBox={`0 0 ${Math.max(1, pz.size.w)} ${Math.max(1, pz.size.h)}`}
          tabIndex={0}
          role="application"
          aria-label="Mapa ilustrado de la Bahía de San Francisco. Arrastra para mover, pellizca o usa + y − para acercar."
          onKeyDown={pz.onKeyDown}
          onClickCapture={pz.onClickCapture}
          onClick={onSvgClick}
          data-testid="map-svg"
          data-k={view.k.toFixed(3)}
        >
          <g transform={`translate(${view.x},${view.y}) scale(${view.k})`}>
            <MapArt />
            {day && (
              <RouteLayer key={day.date} day={day} k={view.k} kRef={kRef} playKey={playKey} onActive={setActiveId} onDone={onRouteDone} />
            )}
            <MapPins k={view.k} day={day} stops={stops} activeId={activeId} large={large} onPin={handleLandmark} />
          </g>
        </svg>

        {/* Day card / intro overlay */}
        <div className={`map-card ${day ? `cat-${day.category}` : 'is-intro'}`} ref={cardRef} data-testid="map-card">
          {day && cat ? (
            <>
              <div className="map-card-head">
                <span className="map-card-emoji" aria-hidden>
                  {day.emoji}
                </span>
                <div>
                  <p className="map-card-date">
                    {day.label} · <span className={`cat-chip cat-${day.category}`}>{cat.short}</span>
                    {day.isExtra && <span className="extra-chip">⚡ Plan Extra</span>}
                    {today === day.date && <span className="today-chip">Hoy</span>}
                  </p>
                  <h2 className="map-card-title">{day.title}</h2>
                </div>
                <button
                  type="button"
                  className="btn btn-gold btn-sm map-card-cta"
                  onClick={() => {
                    stopTour();
                    onOpenDay(day.date);
                  }}
                >
                  Ver día 📋
                </button>
              </div>
              <ol className="stop-chips" aria-label="Paradas del día">
                {stops.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      className={`stop-chip ${activeId === s.id ? 'active' : ''}`}
                      onClick={() => {
                        stopTour();
                        onOpenDay(day.date, s.id);
                      }}
                    >
                      <b>{s.n}</b> {LANDMARK_BY_ID[s.id].name.split(' · ')[0]}
                    </button>
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <>
              <p className="intro-title">
                <span aria-hidden>👋</span> Toquen un <b>día</b> o un <b>lugar</b>
              </p>
              <ul className="legend" aria-label="Categorías">
                {(['ciudad', 'carro', 'casa'] as const).map((c) => (
                  <li key={c}>
                    <i className="dot" style={{ background: CATEGORY_INFO[c].color }} /> {CATEGORY_INFO[c].short}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {/* Zoom buttons */}
        <div className="zoom-ctrls" role="group" aria-label="Zoom">
          <button type="button" onClick={() => (stopTour(), pz.zoomCenter(1.5))} aria-label="Acercar">
            ＋
          </button>
          <button type="button" onClick={() => (stopTour(), pz.zoomCenter(1 / 1.5))} aria-label="Alejar">
            −
          </button>
          <button type="button" onClick={() => (stopTour(), fitDay(day))} aria-label="Centrar mapa" title="Centrar">
            ⌂
          </button>
        </div>

        {/* Popovers */}
        {popover?.kind === 'home' && (
          <div className="map-pop" role="dialog" aria-label="Nuestro depa" data-testid="home-pop">
            <button type="button" className="icon-btn pop-close" onClick={() => setPopover(null)} aria-label="Cerrar">
              ✕
            </button>
            <div className="home-pop">
              <CoupleAvatar size={72} />
              <div>
                <strong>🏠 Nuestro depa · 150 Van Ness Ave</strong>
                <p className="muted">{HOME_ADDRESS}</p>
                <p className="home-rule">✨ {GOLDEN_RULE}</p>
                <a className="btn btn-maps btn-sm" href={homeUrl} target="_blank" rel="noopener noreferrer">
                  📍 Abrir en Google Maps
                </a>
              </div>
            </div>
          </div>
        )}
        {chooseLm && (
          <div className="map-pop" role="dialog" aria-label={`¿Qué día? ${chooseLm.name}`} data-testid="choose-pop">
            <button type="button" className="icon-btn pop-close" onClick={() => setPopover(null)} aria-label="Cerrar">
              ✕
            </button>
            <p>
              <strong>
                {chooseLm.emoji} {chooseLm.name}
              </strong>
              <br />
              <span className="muted">Vamos más de un día. ¿Cuál quieren ver?</span>
            </p>
            <div className="choose-days">
              {daysForLandmark(chooseLm.id).map((d) => (
                <button
                  key={d.date}
                  type="button"
                  className={`btn btn-sm day-choice cat-${d.category}`}
                  onClick={() => {
                    setPopover(null);
                    onSelectDate(d.date);
                    onOpenDay(d.date, chooseLm.id);
                  }}
                >
                  {d.label} · {d.title}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <DayStrip
        selected={selectedDate}
        today={today}
        touring={touring}
        onSelect={(d) => {
          stopTour();
          setPopover(null);
          onSelectDate(d);
        }}
        onToggleTour={() => (touring ? stopTour() : startTour())}
      />
    </section>
  );
}
