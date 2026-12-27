import { useEffect, useRef } from 'react';
import { CATEGORY_INFO, MAP_DAYS } from '../../data/itinerary';

interface Props {
  selected: string | null;
  today: string | null;
  touring: boolean;
  onSelect: (date: string | null) => void;
  onToggleTour: () => void;
}

/** Scrollable bottom strip: ▶ Recorrer el viaje · Todos · 26 Dic … 10 Ene (+ bonus combos). */
export default function DayStrip({ selected, today, touring, onSelect, onToggleTour }: Props) {
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scroller.current?.querySelector<HTMLElement>(`[data-date="${selected ?? 'todos'}"]`);
    el?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [selected]);

  return (
    <div className="day-strip">
      <button
        type="button"
        className={`tour-btn ${touring ? 'is-on' : ''}`}
        onClick={onToggleTour}
        aria-pressed={touring}
        data-testid="tour-btn"
      >
        {touring ? '⏸ Pausar' : '▶ Recorrer el viaje'}
      </button>
      <div className="day-scroller" ref={scroller} role="listbox" aria-label="Elegir día">
        <button
          type="button"
          role="option"
          aria-selected={selected === null}
          data-date="todos"
          className={`day-pill todos ${selected === null ? 'active' : ''}`}
          onClick={() => onSelect(null)}
        >
          <span className="dp-top">✨</span>
          <span className="dp-main">Todos</span>
        </button>
        {MAP_DAYS.map((d) => (
          <button
            key={d.date}
            type="button"
            role="option"
            aria-selected={selected === d.date}
            data-date={d.date}
            aria-label={`${d.label}: ${d.title}`}
            className={`day-pill cat-${d.category} ${d.isExtra ? 'is-extra' : ''} ${selected === d.date ? 'active' : ''} ${today === d.date ? 'is-today' : ''}`}
            onClick={() => onSelect(d.date)}
          >
            <span className="dp-top">
              {d.isExtra ? <span aria-hidden>⚡</span> : <i className="dot" style={{ background: CATEGORY_INFO[d.category].color }} />} {d.weekday}
            </span>
            <span className="dp-main">{d.short}</span>
            <span className="dp-emoji" aria-hidden>
              {d.emoji}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
