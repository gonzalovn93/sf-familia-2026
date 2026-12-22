import { CHECKLIST, GOLDEN_RULE, PLAN_B } from '../data/itinerary';
import { mapsUrl } from '../lib/maps';
import Sheet from './Sheet';

export type ExtraMode = 'checklist' | 'planb';

interface Props {
  mode: ExtraMode | null;
  onClose: () => void;
  checked: string[];
  onToggle: (id: string) => void;
}

/** "Antes de Viajar" packing list and "Plan B Lluvia / Descanso" drawer. */
export default function ChecklistDrawer({ mode, onClose, checked, onToggle }: Props) {
  const total = CHECKLIST.reduce((n, g) => n + g.items.length, 0);
  const done = CHECKLIST.flatMap((g) => g.items).filter((i) => checked.includes(i.id)).length;
  const isPlanB = mode === 'planb';
  const titleId = isPlanB ? 'planb-title' : 'checklist-title';

  return (
    <Sheet
      open={mode !== null}
      onClose={onClose}
      labelledBy={titleId}
      accent={isPlanB ? '#B85332' : '#144237'}
      testId={isPlanB ? 'planb-drawer' : 'checklist-drawer'}
      header={
        <div className="sheet-head">
          <div>
            <p className="sheet-kicker">{isPlanB ? 'Por si llueve o hay cansancio' : 'Para la maleta'}</p>
            <h2 id={titleId}>{isPlanB ? '☔ Plan B Lluvia / Descanso' : '🧳 Antes de Viajar'}</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar" data-autofocus>
            ✕
          </button>
        </div>
      }
    >
      {isPlanB ? (
        <>
          <p className="rule-card">
            <span aria-hidden>💛</span> {GOLDEN_RULE}
          </p>
          <p className="muted">Todo esto está a pocas cuadras del depa en Hayes Valley / Civic Center:</p>
          <ul className="planb-list">
            {PLAN_B.map((p) => (
              <li key={p.id} className="planb-item">
                <span className="planb-emoji" aria-hidden>
                  {p.emoji}
                </span>
                <div>
                  <strong>{p.name}</strong>
                  <p>{p.text}</p>
                  {p.lat != null && p.lng != null && (
                    <a className="btn btn-maps btn-sm" href={mapsUrl(p.lat, p.lng)} target="_blank" rel="noopener noreferrer">
                      📍 Abrir en Google Maps
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <div className="progress" aria-label={`${done} de ${total} listos`}>
            <div className="progress-bar" style={{ width: `${(done / total) * 100}%` }} />
            <span>
              {done} de {total} listos {done === total ? '🎉' : ''}
            </span>
          </div>
          {CHECKLIST.map((g) => (
            <fieldset key={g.group} className="check-group">
              <legend>{g.group}</legend>
              {g.items.map((i) => (
                <label key={i.id} className={`check-item ${checked.includes(i.id) ? 'done' : ''}`}>
                  <input type="checkbox" checked={checked.includes(i.id)} onChange={() => onToggle(i.id)} />
                  <span className="check-box" aria-hidden>
                    ✓
                  </span>
                  <span>{i.text}</span>
                </label>
              ))}
            </fieldset>
          ))}
        </>
      )}
    </Sheet>
  );
}
