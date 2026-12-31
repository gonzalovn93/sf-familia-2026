import { describe, expect, it } from 'vitest';
import {
  CHECKLIST,
  DAYS,
  DAY_BY_DATE,
  EXTRA_DAYS,
  FINAL_MESSAGE,
  GOLDEN_RULE,
  LANDMARKS,
  LANDMARK_BY_ID,
  MAP_DAYS,
  PLAN_B,
  STAMPS,
  SURPRISE_TEXT,
  daysForLandmark,
  pointOf,
  stampItemKey,
} from './itinerary';
import { daysBetween, tripStatus, weekdayOf } from '../lib/dates';
import { mapsUrl } from '../lib/maps';

const WEEKDAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

describe('itinerary data', () => {
  it('has 16 consecutive days from 26 Dic 2026 to 10 Ene 2027', () => {
    expect(DAYS).toHaveLength(16);
    expect(DAYS[0].date).toBe('2026-12-26');
    expect(DAYS[15].date).toBe('2027-01-10');
    DAYS.forEach((d, i) => {
      if (i > 0) expect(daysBetween(DAYS[i - 1].date, d.date)).toBe(1);
    });
  });

  it('weekday labels match the real calendar', () => {
    for (const d of DAYS) {
      expect(d.weekday).toBe(WEEKDAYS[weekdayOf(d.date)]);
      expect(d.label.startsWith(d.weekday)).toBe(true);
    }
  });

  it('every route point and place exists', () => {
    for (const d of DAYS) {
      expect(d.route[0]).toBe('home');
      for (const id of d.route) expect(pointOf(id), `${d.date} route ${id}`).toBeDefined();
      for (const s of d.schedule) for (const p of s.places ?? []) expect(LANDMARK_BY_ID[p], `${d.date} ${p}`).toBeDefined();
    }
  });

  it('has 15 stamps in chronological order, each linked to exactly one item on its day', () => {
    expect(STAMPS).toHaveLength(15);
    STAMPS.forEach((s, i) => {
      expect(stampItemKey(s.id).startsWith(s.date)).toBe(true);
      const count = DAYS.flatMap((d) => d.schedule).filter((it) => it.stamp === s.id).length;
      expect(count).toBe(1);
      if (i > 0) expect(s.date >= STAMPS[i - 1].date).toBe(true);
    });
  });

  it('landmarks have real Bay Area coordinates and fit inside the map', () => {
    for (const l of LANDMARKS) {
      expect(l.x).toBeGreaterThan(0);
      expect(l.x).toBeLessThan(1000);
      expect(l.y).toBeGreaterThan(0);
      expect(l.y).toBeLessThan(1500);
      if (l.id === 'sorpresa') continue;
      expect(l.lat!).toBeGreaterThan(37.3);
      expect(l.lat!).toBeLessThan(38.7);
      expect(l.lng!).toBeGreaterThan(-122.7);
      expect(l.lng!).toBeLessThan(-122.0);
    }
    expect(mapsUrl(37.7766, -122.4195)).toBe('https://www.google.com/maps/search/?api=1&query=37.7766,-122.4195');
  });

  it('category counts match the updated itinerary', () => {
    const count = (c: string) => DAYS.filter((d) => d.category === c).length;
    expect(count('ciudad')).toBe(9);
    expect(count('carro')).toBe(5);
    expect(count('casa')).toBe(2);
  });

  it('keeps the key family texts word for word', () => {
    expect(GOLDEN_RULE).toBe('Nada es obligatorio: si un día quieren descansar, descansamos.');
    expect(FINAL_MESSAGE).toBe('Gracias por venir, papás. Esta casa siempre es su casa. Los queremos mucho, Gonza y Anita.');
    expect(SURPRISE_TEXT).toBe('🤫 No les contamos más — ¡se revela el 8 de enero!');
    const ojos = DAYS.filter((d) => d.ojo).length;
    expect(ojos).toBe(15);
    expect(DAYS.find((d) => d.date === '2026-12-28')!.schedule.at(-1)!.text).toContain("John's Grill");
    expect(DAYS.find((d) => d.date === '2027-01-08')!.schedule.some((s) => s.surprise)).toBe(true);
  });

  it('landmarks map back to the right days', () => {
    expect(daysForLandmark('castello').map((d) => d.date)).toEqual(['2027-01-03']);
    expect(daysForLandmark('johns').map((d) => d.date)).toEqual(['2026-12-28']);
    expect(daysForLandmark('bakerbeach').map((d) => d.date)).toEqual(['2027-01-09']);
    expect(daysForLandmark('lombard').map((d) => d.date)).toEqual(['2027-01-02', '2027-01-05']);
  });

  it('checklist and plan B have content', () => {
    expect(CHECKLIST.flatMap((g) => g.items).length).toBeGreaterThan(10);
    expect(PLAN_B.length).toBeGreaterThan(5);
  });

  it('consolidates Sunday Dec 27 into a single day and keeps Golden Gate Bridge on Wed Dec 30', () => {
    expect(EXTRA_DAYS).toHaveLength(0);
    expect(MAP_DAYS).toHaveLength(16);
    expect(DAY_BY_DATE['2026-12-27-power']).toBeUndefined();

    const sun27 = DAY_BY_DATE['2026-12-27'];
    expect(sun27.category).toBe('ciudad');
    expect(sun27.route).toEqual(['home', 'cityhall', 'ferry', 'pier39', 'ghirardelli', 'traderjoes', 'home']);
    expect(sun27.route).not.toContain('ggbridge');
    expect(sun27.schedule.some((s) => s.text.includes('Waymo') && s.places?.includes('traderjoes'))).toBe(true);
    expect(LANDMARK_BY_ID.traderjoes.address).toBe('788 Laguna St');
    expect(LANDMARK_BY_ID.traderjoes.lat).toBeCloseTo(37.7796, 3);
    expect(LANDMARK_BY_ID.traderjoes.lng).toBeCloseTo(-122.4265, 3);

    const mon28 = DAY_BY_DATE['2026-12-28'];
    expect(mon28.route).toEqual(['home', 'costco', 'target', 'unionsq', 'johns', 'home']);

    const tue29 = DAY_BY_DATE['2026-12-29'];
    expect(tue29.category).toBe('casa');
    expect(tue29.route).toEqual(['home']);
    expect(tue29.schedule.some((s) => s.stamp === 'juegos')).toBe(true);

    const wed30 = DAY_BY_DATE['2026-12-30'];
    expect(wed30.route).toEqual(['home', 'painted', 'panhandle', 'unionsq', 'home']);
    expect(wed30.schedule.some((s) => s.stamp === 'painted')).toBe(true);
    expect(wed30.schedule.some((s) => s.stamp === 'galletas')).toBe(false);

    const thu31 = DAY_BY_DATE['2026-12-31'];
    expect(thu31.route).toContain('ggbridge');
    expect(thu31.schedule.some((s) => s.places?.includes('ggbridge') && s.stamp === 'goldengate')).toBe(true);
    expect(thu31.schedule.some((s) => s.stamp === 'anionuevo')).toBe(true);

    const thu7 = DAY_BY_DATE['2027-01-07'];
    expect(thu7.category).toBe('ciudad');
    expect(thu7.route).toEqual(['home', 'dragongate', 'fortune', 'washsq', 'home']);
    expect(thu7.schedule.some((s) => s.places?.includes('fortune') && s.stamp === 'galletas')).toBe(true);
    expect(thu7.schedule.some((s) => s.stamp === 'matri')).toBe(true);
  });
});

describe('trip status', () => {
  it('counts down before, highlights during, thanks after', () => {
    expect(tripStatus('2026-12-22')).toEqual({ phase: 'before', daysLeft: 4 });
    expect(tripStatus('2026-12-29')).toEqual({ phase: 'during', date: '2026-12-29', dayNumber: 4 });
    expect(tripStatus('2027-01-11')).toEqual({ phase: 'after' });
  });
});
