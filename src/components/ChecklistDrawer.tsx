import { CHECKLIST, GOLDEN_RULE, PLAN_B } from '../data/itinerary';
import { PLAN_B_FACTS } from '../data/sfFacts';
import { COUPLES, type CoupleId, type SyncStatus } from '../lib/familySync';
import { mapsUrl } from '../lib/maps';
import Sheet from './Sheet';

export type ExtraMode = 'checklist' | 'planb';

interface Props {
  mode: ExtraMode | null;
  onClose: () => void;
  couple: CoupleId;
  onSelectCouple: (c: CoupleId) => void;
  checklistsByCouple: Record<CoupleId, string[]>;
  onToggle: (id: string) => void;
  syncStatus: SyncStatus;
}

function syncText(status: SyncStatus, coupleLabel: string): string {
  if (status === 'synced') return `☁️ Sincronizado en vivo · maleta de ${coupleLabel}`;
  if (status === 'syncing') return `🔄 Guardando cambios de ${coupleLabel}…`;
  if (status === 'offline') return '📴 Guardado sin señal · se sincroniza al volver internet';
  return `📱 Guardado en este dispositivo · ${coupleLabel}`;
}

/** "Antes de Viajar" packing list (per couple, cloud-synced) and "Plan B Lluvia / Descanso" drawer. */
export default function ChecklistDrawer({
  mode,
  onClose,
  couple,
  onSelectCouple,
  checklistsByCouple,
  onToggle,
  syncStatus,
}: Props) {
  const checked = checklistsByCouple[couple] ?? [];
  const allIds = CHECKLIST.flatMap((g) => g.items.map((i) => i.id));
  const total = allIds.length;
  const done = allIds.filter((id) => checked.includes(id)).length;
  const activeCouple = COUPLES.find((c) => c.id === couple) ?? COUPLES[0];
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
            <p className="sheet-kicker">{isPlanB ? 'Por si llueve o hay cansancio' : 'Para la maleta · por pareja'}</p>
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
                  {PLAN_B_FACTS[p.id] && (
                    <details className="stop-fact">
                      <summary>
                        <span aria-hidden>📖</span> ¿Sabías que…?
                      </summary>
                      <div className="stop-fact-body">
                        <p>{PLAN_B_FACTS[p.id]}</p>
                      </div>
                    </details>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <div className="couple-tabs" role="tablist" aria-label="Elegir maleta de pareja" data-testid="couple-tabs">
            {COUPLES.map((c) => {
              const count = allIds.filter((id) => (checklistsByCouple[c.id] ?? []).includes(id)).length;
              const active = c.id === couple;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`couple-tab-${c.id}`}
                  className={`couple-tab ${active ? 'active' : ''}`}
                  onClick={() => onSelectCouple(c.id)}
                >
                  <span className="ct-name">
                    <span aria-hidden>{c.emoji}</span> {c.label}
                  </span>
                  <span className="ct-count">
                    {count}/{total}
                  </span>
                </button>
              );
            })}
          </div>

          <p className={`sync-pill is-${syncStatus}`} data-testid="checklist-sync-status">
            {syncText(syncStatus, activeCouple.label)}
          </p>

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
