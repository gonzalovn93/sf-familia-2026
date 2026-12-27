import { CANONICAL_URL } from '../config/cloudConfig';
import { SURPRISE_TEXT, TRIP_TITLE, type TripDay } from '../data/itinerary';
import { COUPLES, type CoupleId } from './familySync';

export function shareGuideUrl(target?: CoupleId | 'general', dateHash?: string): string {
  const base = CANONICAL_URL.replace(/\/+$/, '/');
  const query =
    target && target !== 'general'
      ? `?pareja=${target === 'pilar-rolando' ? 'pilar' : 'julio'}`
      : '';
  const hash = dateHash ? `#mapa/${dateHash}` : '';
  return `${base}${query}${hash}`;
}

export function whatsAppHref(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function familyGuideWhatsAppText(target: CoupleId | 'general' = 'general'): string {
  const url = shareGuideUrl(target);
  const coupleObj = target !== 'general' ? COUPLES.find((c) => c.id === target) : null;
  const greeting = coupleObj
    ? `🎄 *${TRIP_TITLE} · ${coupleObj.label}* 🌉`
    : `🎄 *${TRIP_TITLE} · Navidad y Año Nuevo 2026/27* 🌉`;

  const maletaHint = coupleObj
    ? `• En *📅 Calendario → 🧳 Antes de Viajar* ya está lista su maleta (*${coupleObj.label}*).`
    : `• En *📅 Calendario → 🧳 Antes de Viajar* cada pareja tiene su lista de maleta.`;

  return [
    greeting,
    'Les hicimos con mucho cariño nuestra guía interactiva del viaje (26 dic – 10 ene):',
    url,
    '',
    '• Arriba tienen el botón *A+* para agrandar la letra.',
    maletaHint,
    '• Nuestro *🛂 Pasaporte SF* es compartido en vivo entre los seis.',
  ].join('\n');
}

export function dayPlanWhatsAppText(day: TripDay): string {
  const lines = day.schedule.map((s) => {
    if (s.surprise) return `• *${s.time}:* Sorpresa 🎁 (${SURPRISE_TEXT})`;
    const transport = s.transport ? ` — ${s.transport.label}` : '';
    const note = s.note ? ` _(${s.note})_` : '';
    return `• *${s.time}:* ${s.text}${transport}${note}`;
  });

  const parts = [
    `${day.emoji} *${day.label} — ${day.title}*`,
    `👨‍👩‍👧‍👦 ¿Quiénes van? ${day.quienes}`,
    '',
    ...lines,
  ];

  if (day.ojo) {
    parts.push('', `👀 *Ojo:* ${day.ojo}`);
  }

  parts.push('', '🗺️ Ver ruta y Google Maps:', shareGuideUrl('general', day.date));
  return parts.join('\n');
}

export function dayPlanWhatsAppUrl(day: TripDay): string {
  return whatsAppHref(dayPlanWhatsAppText(day));
}

export function passportWhatsAppUrl(stampedNames: string[], total: number): string {
  const count = stampedNames.length;
  const list = count > 0 ? `\nSellos: ${stampedNames.map((n) => `✅ ${n}`).join(' · ')}` : '';
  const text = [
    `🛂 *Pasaporte SF · Familia Vasquez de la Puente*`,
    count === total
      ? `🏆 ¡Completamos los ${total} sellos de nuestro viaje a San Francisco! 🎉`
      : `¡Ya llevamos *${count} de ${total} sellos* en nuestro viaje a San Francisco! 🎉${list}`,
    '',
    `${CANONICAL_URL}#pasaporte`,
  ].join('\n');
  return whatsAppHref(text);
}
