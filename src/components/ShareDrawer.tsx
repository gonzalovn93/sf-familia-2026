import { useEffect, useMemo, useState } from 'react';
import { FAMILY, TRIP_TITLE } from '../data/itinerary';
import { COUPLES, type CoupleId, type SyncStatus } from '../lib/familySync';
import { encodeQrMatrix } from '../lib/qr';
import { familyGuideWhatsAppText, shareGuideUrl, whatsAppHref } from '../lib/share';
import Sheet from './Sheet';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface Props {
  open: boolean;
  onClose: () => void;
  syncStatus: SyncStatus;
  installPrompt: BeforeInstallPromptEvent | null;
  onInstalled: () => void;
}

type ShareTarget = 'general' | CoupleId;

const TARGETS: { id: ShareTarget; label: string }[] = [
  { id: 'general', label: '👨‍👩‍👧‍👦 Toda la familia' },
  { id: 'pilar-rolando', label: '👫 Pilar & Rolando' },
  { id: 'julio-anamaria', label: '👫 Julio & Ana Maria' },
];

export default function ShareDrawer({ open, onClose, syncStatus, installPrompt, onInstalled }: Props) {
  const [target, setTarget] = useState<ShareTarget>('general');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [target, open]);

  const url = shareGuideUrl(target);
  const waText = familyGuideWhatsAppText(target);
  const qr = useMemo(() => encodeQrMatrix(url), [url]);
  const margin = 3;
  const viewSize = qr.length + margin * 2;
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      /* fallback prompt */
      window.prompt('Copia este link:', url);
    }
  };

  const nativeShare = async () => {
    try {
      await navigator.share({
        title: `${TRIP_TITLE} · ${FAMILY}`,
        text: 'Nuestra guía interactiva del viaje a San Francisco 🎄🌉',
        url,
      });
    } catch {
      /* user cancelled */
    }
  };

  const triggerInstall = async () => {
    if (!installPrompt) return;
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') onInstalled();
    } catch {
      /* ignore */
    }
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      labelledBy="share-title"
      accent="#144237"
      testId="share-drawer"
      header={
        <div className="sheet-head">
          <div>
            <p className="sheet-kicker">Para los papás y suegros</p>
            <h2 id="share-title">📲 Compartir nuestra guía</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar" data-autofocus>
            ✕
          </button>
        </div>
      }
    >
      <p className={`sync-pill is-${syncStatus}`}>
        {syncStatus === 'synced'
          ? '☁️ Pasaporte compartido y maletas sincronizadas en vivo'
          : syncStatus === 'offline'
            ? '📴 Modo sin internet activo · sincroniza al volver la señal'
            : '✨ Un mismo link para los seis · sin cuentas ni contraseñas'}
      </p>

      <div className="share-targets" role="group" aria-label="Para quién es el link">
        {TARGETS.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={target === t.id}
            data-testid={`share-target-${t.id}`}
            className={`filter-chip ${target === t.id ? 'active' : ''}`}
            onClick={() => setTarget(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {target !== 'general' && (
        <p className="share-hint">
          💡 Este link abre con la maleta de <strong>{COUPLES.find((c) => c.id === target)?.label}</strong> ya seleccionada.
        </p>
      )}

      <div className="share-actions">
        <a
          className="btn btn-whatsapp btn-block"
          href={whatsAppHref(waText)}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="share-wa-btn"
        >
          💬 Enviar por WhatsApp
        </a>
        <div className="share-row">
          <button type="button" className="btn btn-gold" onClick={copyLink} data-testid="copy-link-btn">
            {copied ? '✅ ¡Link copiado!' : '📋 Copiar link'}
          </button>
          {canNativeShare && (
            <button type="button" className="btn btn-ghost" onClick={nativeShare}>
              📤 Más apps…
            </button>
          )}
        </div>
      </div>

      <div className="qr-card" data-testid="qr-card">
        <p className="qr-kicker">📱 Escanear con la cámara del celular</p>
        <div className="qr-frame">
          <svg
            viewBox={`0 0 ${viewSize} ${viewSize}`}
            shapeRendering="crispEdges"
            role="img"
            aria-label={`Código QR para abrir ${url}`}
            data-testid="qr-svg"
          >
            <rect width={viewSize} height={viewSize} fill="#FFFFFF" rx="1.5" />
            {qr.map((row, r) =>
              row.map((dark, c) =>
                dark ? <rect key={`${r}-${c}`} x={c + margin} y={r + margin} width={1} height={1} fill="#144237" /> : null,
              ),
            )}
          </svg>
        </div>
        <p className="qr-url">{url.replace(/^https?:\/\//, '')}</p>
      </div>

      <div className="install-card">
        <h3>🏠 Guardarla como App (funciona sin señal)</h3>
        <p className="muted">
          Así les queda un ícono en su celular y pueden ver el mapa, horarios y Muir Woods incluso sin internet:
        </p>
        {installPrompt && (
          <button type="button" className="btn btn-green btn-block install-cta" onClick={triggerInstall}>
            ⬇️ Instalar App en este dispositivo
          </button>
        )}
        <ul className="install-steps">
          <li>
            <strong>🍎 En iPhone (Safari):</strong> Toca el botón <em>Compartir</em> (cuadradito con flecha) →{' '}
            <strong>Agregar a inicio</strong>.
          </li>
          <li>
            <strong>🤖 En Android (Chrome):</strong> Toca los tres puntitos <code>⋮</code> arriba →{' '}
            <strong>Agregar a la pantalla principal</strong>.
          </li>
        </ul>
      </div>
    </Sheet>
  );
}
