import { useEffect, useState } from 'react';
import { CATEGORY_INFO, DAYS, DAY_BY_DATE, EXTRA_DAYS, FINAL_MESSAGE, itemKey, type Category, type TripDay } from '../data/itinerary';
import { TRIP_START_MS, countdownParts, overrideToday, tripStatus, weekdayOf } from '../lib/dates';
import type { CoupleId } from '../lib/familySync';
import type { ExtraMode } from './ChecklistDrawer';
import SurpriseCard from './SurpriseCard';
import { CoupleAvatar } from './CoupleAvatar';

interface Props {
  onOpenDay: (date: string) => void;
  onShowOnMap: (date: string) => void;
  onOpenExtra: (m: ExtraMode) => void;
  isVisited: (key: string) => boolean;
  couple?: CoupleId;
}

type Filter = 'todos' | Category;
const WEEK = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];

function CountdownBanner({
  onOpenDay,
  onShowOnMap,
  onOpenExtra,
  couple,
}: Pick<Props, 'onOpenDay' | 'onShowOnMap' | 'onOpenExtra' | 'couple'>) {
  const status = tripStatus();
  const [now, setNow] = useState(() => Date.now());
  const live = status.phase === 'before' && status.daysLeft > 1 && !overrideToday();
  useEffect(() => {
    if (!live) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [live]);

  if (status.phase === 'before' && status.daysLeft === 1) {
    if (couple === 'julio-anamaria') {
      return (
        <section className="today-banner is-before" data-testid="today-banner">
          <span className="tb-emoji" aria-hidden>
            ✈️
          </span>
          <div>
            <p className="tb-kicker">Cuenta regresiva · 150 Van Ness</p>
            <h2>¡Los esperamos este domingo 27 en San Francisco!</h2>
            <p className="tb-sub">
              Esta noche llegan Pilar y Rolando, y el domingo por fin estamos los seis juntos para pizza night en el depa 🍕💛
            </p>
            <div className="tb-actions">
              <button type="button" className="btn btn-gold" onClick={() => onOpenExtra('checklist')}>
                Revisar maleta 🧳
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => onOpenDay('2026-12-27')}>
                Ver domingo 27 📋
              </button>
            </div>
          </div>
        </section>
      );
    }
    return (
      <section className="today-banner is-before" data-testid="today-banner">
        <span className="tb-emoji" aria-hidden>
          🏠
        </span>
        <div>
          <p className="tb-kicker">Esta noche en casa · 150 Van Ness</p>
          <h2>¡Bienvenidos hoy a San Francisco!</h2>
          <p className="tb-sub">
            Esta noche solo toca descansar rico del vuelo largo 💛 Mañana sábado 26 arrancamos con calma por el barrio (y el domingo 27 se suman Julio y Ana Maria).
          </p>
          <div className="tb-actions">
            <button type="button" className="btn btn-gold" onClick={() => onOpenDay('2026-12-26')}>
              Ver mañana (Sáb 26) 📋
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => onShowOnMap('2026-12-26')}>
              Ver en el mapa 🗺️
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (status.phase === 'before') {
    const p = countdownParts(TRIP_START_MS - now);
    return (
      <section className="today-banner is-before" data-testid="today-banner">
        <span className="tb-emoji" aria-hidden>
          🎄
        </span>
        <div>
          <p className="tb-kicker">Cuenta regresiva</p>
          <h2>
            ¡{status.daysLeft === 1 ? 'Falta 1 día' : `Faltan ${status.daysLeft} días`} para que lleguen!
          </h2>
          {live && (
            <p className="tb-clock" aria-live="off">
              <b>{p.days}</b>d <b>{String(p.hours).padStart(2, '0')}</b>h <b>{String(p.minutes).padStart(2, '0')}</b>m{' '}
              <b>{String(p.seconds).padStart(2, '0')}</b>s
            </p>
          )}
          <p className="tb-sub">Los esperamos el sábado 26 de diciembre en el depa 🏠</p>
        </div>
      </section>
    );
  }
  if (status.phase === 'during') {
    const d = DAY_BY_DATE[status.date];
    return (
      <section className={`today-banner is-during cat-${d.category}`} data-testid="today-banner">
        <span className="tb-emoji" aria-hidden>
          {d.emoji}
        </span>
        <div>
          <p className="tb-kicker">Hoy · Día {status.dayNumber} de 16</p>
          <h2>
            {d.label}: {d.title}
          </h2>
          <div className="tb-actions">
            <button type="button" className="btn btn-gold" onClick={() => onOpenDay(d.date)}>
              Ver el día de hoy 📋
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => onShowOnMap(d.date)}>
              Ver en el mapa 🗺️
            </button>
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="today-banner is-after" data-testid="today-banner">
      <CoupleAvatar size={64} />
      <div>
        <p className="tb-kicker">Hasta pronto 💛</p>
        <h2>{FINAL_MESSAGE}</h2>
      </div>
    </section>
  );
}

function DayCard({ d, today, onOpenDay, onShowOnMap, isVisited }: { d: TripDay; today: string | null } & Pick<Props, 'onOpenDay' | 'onShowOnMap' | 'isVisited'>) {
  const cat = CATEGORY_INFO[d.category];
  const visitedCount = d.schedule.filter((_, i) => isVisited(itemKey(d.date, i))).length;
  return (
    <article id={`card-${d.date}`} className={`day-card cat-${d.category} ${today === d.date ? 'is-today' : ''}`} data-testid="day-card">
      <header className="day-card-head">
        <div className="dch-date">
          <span className="dch-wd">{d.weekday}</span>
          <span className="dch-num">{d.short.split(' ')[0]}</span>
          <span className="dch-mon">{d.short.split(' ')[1]}</span>
        </div>
        <div className="dch-text">
          <p className="dch-cat">
            <span className={`cat-chip cat-${d.category}`}>
              {cat.emoji} {cat.label}
            </span>
            {today === d.date && <span className="today-chip">Hoy</span>}
            {visitedCount > 0 && (
              <span className="visited-chip">
                ✓ {visitedCount}/{d.schedule.length}
              </span>
            )}
          </p>
          <h3>
            {d.emoji} {d.title}
          </h3>
          {d.badge && <span className="badge-gold">💛 {d.badge}</span>}
        </div>
      </header>
      <table className="sched">
        <tbody>
          {d.schedule.map((s, i) => (
            <tr key={i} className={isVisited(itemKey(d.date, i)) ? 'is-visited' : ''}>
              <th scope="row">{s.time}</th>
              <td>
                {s.text}
                {s.note && <small className="sched-note">📝 {s.note}</small>}
                {s.surprise && <SurpriseCard />}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="quienes small">
        <span aria-hidden>👨‍👩‍👧‍👦</span> <strong>¿Quiénes van?</strong> {d.quienes}
      </p>
      {d.ojo && (
        <aside className="ojo">
          <strong>👀 Ojo:</strong> {d.ojo}
        </aside>
      )}
      {d.finalMessage && (
        <div className="farewell small">
          <CoupleAvatar size={56} />
          <p>{d.finalMessage}</p>
        </div>
      )}
      <div className="card-actions">
        <button type="button" className="btn btn-green" onClick={() => onShowOnMap(d.date)}>
          Ver en el mapa 🗺️
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => onOpenDay(d.date)}>
          Ver detalle 📋
        </button>
      </div>
    </article>
  );
}

/** 📅 Calendar: countdown, 16-day grid, filters and printed-style daily cards. */
export default function CalendarView({ onOpenDay, onShowOnMap, onOpenExtra, isVisited, couple }: Props) {
  const [filter, setFilter] = useState<Filter>('todos');
  const status = tripStatus();
  const today = status.phase === 'during' ? status.date : null;
  const shown = DAYS.filter((d) => filter === 'todos' || d.category === filter);
  const lead = (weekdayOf(DAYS[0].date) + 6) % 7; // Monday-first offset

  useEffect(() => {
    if (!today) return;
    const t = window.setTimeout(() => document.getElementById(`card-${today}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 400);
    return () => window.clearTimeout(t);
  }, [today]);

  const jumpTo = (date: string) => {
    const el = document.getElementById(`card-${date}`);
    if (!el) {
      setFilter('todos');
      window.setTimeout(() => jumpTo(date), 60);
      return;
    }
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    el.classList.add('flash');
    window.setTimeout(() => el.classList.remove('flash'), 1600);
  };

  const filters: { id: Filter; label: string; color?: string }[] = [
    { id: 'todos', label: 'Todos' },
    { id: 'ciudad', label: CATEGORY_INFO.ciudad.short, color: CATEGORY_INFO.ciudad.color },
    { id: 'carro', label: CATEGORY_INFO.carro.short, color: CATEGORY_INFO.carro.color },
    { id: 'casa', label: CATEGORY_INFO.casa.short, color: CATEGORY_INFO.casa.color },
  ];

  return (
    <section className="calendar-view page" aria-label="Calendario">
      <CountdownBanner onOpenDay={onOpenDay} onShowOnMap={onShowOnMap} onOpenExtra={onOpenExtra} couple={couple} />

      <div className="quick-btns">
        <button type="button" className="quick-btn" onClick={() => onOpenExtra('checklist')}>
          <span aria-hidden>🧳</span> Antes de Viajar
        </button>
        <button type="button" className="quick-btn terra" onClick={() => onOpenExtra('planb')}>
          <span aria-hidden>☔</span> Plan B Lluvia / Descanso
        </button>
      </div>

      {EXTRA_DAYS.map((ex) => {
        const visitedCount = ex.schedule.filter((_, i) => isVisited(itemKey(ex.date, i))).length;
        return (
          <section key={ex.date} className="extra-day-banner" data-testid="extra-day-card" aria-label={`Plan extra: ${ex.title}`}>
            <div className="edb-head">
              <span className="edb-emoji" aria-hidden>
                {ex.emoji}
              </span>
              <div className="edb-text">
                <p className="edb-kicker">
                  <span className="extra-chip">⚡ Plan Extra</span> {ex.badge ?? 'Combo opcional'}
                  {visitedCount > 0 && (
                    <span className="visited-chip">
                      ✓ {visitedCount}/{ex.schedule.length}
                    </span>
                  )}
                </p>
                <h3>
                  {ex.label} — {ex.title}
                </h3>
                <p className="edb-sub">
                  150 Van Ness → City Hall → Ferry Building → Pier 39 → Ghirardelli → Golden Gate (Sunset ~4:58pm) · Con guía de taxis 🚕 para caminar poco
                </p>
              </div>
            </div>
            <div className="edb-actions">
              <button type="button" className="btn btn-green btn-sm" onClick={() => onShowOnMap(ex.date)}>
                Ver en el mapa 🗺️
              </button>
              <button type="button" className="btn btn-gold btn-sm" onClick={() => onOpenDay(ex.date)}>
                Ver ruta y taxis 📋
              </button>
            </div>
          </section>
        );
      })}

      <div className="cal-grid-wrap">
        <h2 className="section-title">16 días juntos · 26 Dic → 10 Ene</h2>
        <div className="cal-grid" role="grid" aria-label="Calendario del viaje">
          {WEEK.map((w) => (
            <span key={w} className="cal-wd" role="columnheader">
              {w}
            </span>
          ))}
          {Array.from({ length: lead }, (_, i) => (
            <span key={`b${i}`} className="cal-blank" aria-hidden />
          ))}
          {DAYS.map((d) => {
            const dim = filter !== 'todos' && d.category !== filter;
            return (
              <button
                key={d.date}
                type="button"
                role="gridcell"
                className={`cal-cell cat-${d.category} ${dim ? 'is-dim' : ''} ${today === d.date ? 'is-today' : ''}`}
                onClick={() => jumpTo(d.date)}
                aria-label={`${d.label}: ${d.title}`}
              >
                <span className="cc-num">{d.short.split(' ')[0]}</span>
                <span className="cc-mon">{d.short.split(' ')[1]}</span>
                <span className="cc-emoji" aria-hidden>
                  {d.emoji}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="filters" role="group" aria-label="Filtrar días">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            className={`filter-chip ${filter === f.id ? 'active' : ''}`}
            style={f.color ? { ['--chip' as string]: f.color } : undefined}
            onClick={() => setFilter(f.id)}
            data-filter={f.id}
          >
            {f.color && <i className="dot" style={{ background: f.color }} />} {f.label}{' '}
            <span className="count">{f.id === 'todos' ? DAYS.length : DAYS.filter((d) => d.category === f.id).length}</span>
          </button>
        ))}
      </div>

      <div className="day-cards">
        {shown.map((d) => (
          <DayCard key={d.date} d={d} today={today} onOpenDay={onOpenDay} onShowOnMap={onShowOnMap} isVisited={isVisited} />
        ))}
      </div>
    </section>
  );
}
