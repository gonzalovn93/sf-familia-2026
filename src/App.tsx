import { useCallback, useEffect, useState } from 'react';
import Header, { type View } from './components/Header';
import CartoonMapView from './components/CartoonMapView';
import CalendarView from './components/CalendarView';
import PassportView from './components/PassportView';
import DayDetailDrawer from './components/DayDetailDrawer';
import ChecklistDrawer, { type ExtraMode } from './components/ChecklistDrawer';
import Confetti from './components/Confetti';
import { DAYS, DAY_BY_DATE } from './data/itinerary';
import { useLocalStorage, useStoredSet } from './hooks/useLocalStorage';
import { confettiFromElement } from './lib/confetti';
import { tripStatus } from './lib/dates';

const VIEWS: View[] = ['mapa', 'calendario', 'pasaporte'];

function parseHash(): { view: View; date: string | null } {
  const [v, d] = location.hash.replace(/^#\/?/, '').split('/');
  return {
    view: VIEWS.includes(v as View) ? (v as View) : 'mapa',
    date: d && DAY_BY_DATE[d] ? d : null,
  };
}

function initialMapDate(): string | null {
  const { date } = parseHash();
  if (date) return date;
  const s = tripStatus();
  return s.phase === 'during' ? s.date : null;
}

export default function App() {
  const [view, setViewState] = useState<View>(() => parseHash().view);
  const [mapDate, setMapDate] = useState<string | null>(initialMapDate);
  const [drawer, setDrawer] = useState<{ date: string; focus?: string | null } | null>(null);
  const [extra, setExtra] = useState<ExtraMode | null>(null);
  const [large, setLarge] = useLocalStorage<boolean>('sfv-large-text', false);
  const visited = useStoredSet('sfv-visited');
  const checklist = useStoredSet('sfv-checklist');

  useEffect(() => {
    document.documentElement.dataset.text = large ? 'lg' : 'md';
  }, [large]);

  useEffect(() => {
    const onHash = () => {
      const { view: v, date } = parseHash();
      setViewState(v);
      if (v === 'mapa' && date) setMapDate(date);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const goView = useCallback((v: View, date?: string | null) => {
    const target = date ? `#${v}/${date}` : `#${v}`;
    if (location.hash !== target) location.hash = target;
    setViewState(v);
    if (v === 'mapa' && date !== undefined) setMapDate(date);
    if (v !== 'mapa') window.scrollTo({ top: 0 });
  }, []);

  const selectMapDate = useCallback((date: string | null) => {
    setMapDate(date);
    history.replaceState(null, '', date ? `#mapa/${date}` : '#mapa');
  }, []);

  const openDay = useCallback((date: string, focus?: string | null) => setDrawer({ date, focus }), []);
  const closeDay = useCallback(() => setDrawer(null), []);
  const closeExtra = useCallback(() => setExtra(null), []);

  const toggleVisited = useCallback(
    (key: string, el: Element | null) => {
      const turningOn = !visited.has(key);
      visited.toggle(key);
      if (turningOn) {
        const [date, idx] = key.split('#');
        const item = DAY_BY_DATE[date]?.schedule[+idx];
        confettiFromElement(el, item?.stamp ? 110 : 36);
      }
    },
    [visited],
  );

  return (
    <div className={`app view-${view}`}>
      <a className="skip-link" href="#main">
        Saltar al contenido
      </a>
      <Header view={view} onView={(v) => goView(v, v === 'mapa' ? mapDate : undefined)} large={large} onLarge={setLarge} />
      <main id="main" className="main" role="tabpanel" aria-labelledby={`tab-${view}`}>
        {view === 'mapa' && (
          <CartoonMapView selectedDate={mapDate} onSelectDate={selectMapDate} onOpenDay={openDay} large={large} />
        )}
        {view === 'calendario' && (
          <CalendarView
            onOpenDay={openDay}
            onShowOnMap={(d) => goView('mapa', d)}
            onOpenExtra={setExtra}
            isVisited={visited.has}
          />
        )}
        {view === 'pasaporte' && <PassportView isVisited={visited.has} onToggle={toggleVisited} onOpenDay={openDay} />}
      </main>

      <DayDetailDrawer
        day={drawer ? DAY_BY_DATE[drawer.date] : null}
        focusPlace={drawer?.focus}
        isVisited={visited.has}
        onToggleVisited={toggleVisited}
        onClose={closeDay}
        onNavigate={(d) => {
          setDrawer({ date: d });
          if (view === 'mapa') selectMapDate(d);
        }}
        onShowOnMap={(d) => {
          setDrawer(null);
          goView('mapa', d);
        }}
      />
      <ChecklistDrawer mode={extra} onClose={closeExtra} checked={checklist.list} onToggle={(id) => checklist.toggle(id)} />
      <Confetti />
      <footer className="app-footer">
        Hecho con 💛 por Gonza y Anita · {DAYS.length} días juntos en San Francisco
      </footer>
    </div>
  );
}
