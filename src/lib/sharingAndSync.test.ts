import { describe, expect, it } from 'vitest';
import { ALL_DAYS, CHECKLIST, DAY_BY_DATE, itemKey } from '../data/itinerary';
import { applyPendingMutations, buildDeleteMarkUrl } from './familySync';
import { encodeQrMatrix } from './qr';
import { dayPlanWhatsAppText, familyGuideWhatsAppText, passportWhatsAppUrl, shareGuideUrl } from './share';

describe('Supabase PostgREST sync helpers', () => {
  it('URL-encodes # in schedule item keys for DELETE queries', () => {
    const url = buildDeleteMarkUrl(
      'https://abcxyz.supabase.co/',
      'sf-vasquez-2026-7k9m',
      'visited',
      itemKey('2026-12-26', 4),
    );
    expect(url).toBe(
      'https://abcxyz.supabase.co/rest/v1/sf_familia_marks?room=eq.sf-vasquez-2026-7k9m&scope=eq.visited&item_key=eq.2026-12-26%234',
    );
    expect(url).not.toContain('#');
  });

  it('all schedule & checklist keys satisfy the Postgres CHECK length constraint (2..32)', () => {
    for (const day of ALL_DAYS) {
      day.schedule.forEach((_, idx) => {
        const k = itemKey(day.date, idx);
        expect(k.length).toBeGreaterThanOrEqual(2);
        expect(k.length).toBeLessThanOrEqual(32);
      });
    }
    for (const group of CHECKLIST) {
      for (const item of group.items) {
        expect(item.id.length).toBeGreaterThanOrEqual(2);
        expect(item.id.length).toBeLessThanOrEqual(32);
      }
    }
  });

  it('applies pending offline mutations on top of remote snapshots without flickering', () => {
    const merged = applyPendingMutations(
      ['2026-12-26#4'],
      { 'pilar-rolando': ['pasaporte'], 'julio-anamaria': ['casaca'] },
      [
        { scope: 'visited', itemKey: '2026-12-30#1', active: true },
        { scope: 'checklist:pilar-rolando', itemKey: 'pasaporte', active: false },
        { scope: 'checklist:julio-anamaria', itemKey: 'lentes', active: true },
      ],
    );
    expect(merged.visited).toEqual(['2026-12-26#4', '2026-12-30#1']);
    expect(merged.checklists['pilar-rolando']).toEqual([]);
    expect(merged.checklists['julio-anamaria']).toEqual(['casaca', 'lentes']);
  });
});

describe('WhatsApp sharing helpers', () => {
  it('generates general and couple-tailored links', () => {
    expect(shareGuideUrl('general')).toBe('https://gonzalovn93.github.io/sf-familia-2026/');
    expect(shareGuideUrl('pilar-rolando')).toBe('https://gonzalovn93.github.io/sf-familia-2026/?pareja=pilar');
    expect(shareGuideUrl('julio-anamaria')).toBe('https://gonzalovn93.github.io/sf-familia-2026/?pareja=julio');
  });

  it('mentions A+, maleta, and shared Pasaporte in the family greeting', () => {
    const msg = familyGuideWhatsAppText('pilar-rolando');
    expect(msg).toContain('Pilar & Rolando');
    expect(msg).toContain('?pareja=pilar');
    expect(msg).toContain('A+');
    expect(msg).toContain('Pasaporte SF');
  });

  it('formats a daily WhatsApp plan while keeping Jan 8 surprise secret', () => {
    const jan8 = DAY_BY_DATE['2027-01-08'];
    const text = dayPlanWhatsAppText(jan8);
    expect(text).toContain('Vie 8 Ene — Google y una sorpresa');
    expect(text).toContain('Sorpresa 🎁');
    expect(text).toContain('#mapa/2027-01-08');
    expect(text.toLowerCase()).not.toContain('mozart');
    expect(text.toLowerCase()).not.toContain('candlelight');
  });

  it('formats Domingo Power WhatsApp plan with taxi guidance and deep link', () => {
    const power = DAY_BY_DATE['2026-12-27-power'];
    const text = dayPlanWhatsAppText(power);
    expect(text).toContain('Domingo Power');
    expect(text).toContain('TAXI / UBER');
    expect(text).toContain('#mapa/2026-12-27-power');
  });

  it('builds a WhatsApp link for Passport progress', () => {
    const href = passportWhatsAppUrl(['Cascanueces', 'Golden Gate'], 12);
    expect(href).toMatch(/^https:\/\/wa\.me\/\?text=/);
    const decoded = decodeURIComponent(href.replace('https://wa.me/?text=', ''));
    expect(decoded).toContain('2 de 12 sellos');
    expect(decoded).toContain('Cascanueces');
  });
});

describe('QR Code encoder', () => {
  it('encodes the live guide URL into a valid square QR matrix with 3 finder patterns', () => {
    const m = encodeQrMatrix(shareGuideUrl('general'));
    expect(m.length).toBe(29);
    expect(m.every((row) => row.length === 29)).toBe(true);

    for (const [top, left] of [
      [0, 0],
      [0, 22],
      [22, 0],
    ]) {
      expect(m[top][left]).toBe(true);
      expect(m[top + 6][left + 6]).toBe(true);
      expect(m[top + 3][left + 3]).toBe(true);
      expect(m[top + 1][left + 1]).toBe(false);
    }
    expect(m[21][8]).toBe(true);
  });

  it('also encodes longer couple-specific URLs cleanly (Version 4)', () => {
    const m = encodeQrMatrix(shareGuideUrl('julio-anamaria'));
    expect(m.length).toBe(33);
  });
});
