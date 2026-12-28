import { describe, expect, it } from 'vitest';
import { ALL_DAYS, DAY_BY_DATE, LANDMARKS, PLAN_B } from './itinerary';
import { LANDMARK_FACTS, PLAN_B_FACTS, factForLandmark, factsForDay } from './sfFacts';

describe('SF history & fun facts dataset', () => {
  it('covers every non-secret landmark with a concise Spanish historical fact', () => {
    const publicLandmarks = LANDMARKS.filter((l) => l.id !== 'sorpresa');
    expect(publicLandmarks.length).toBeGreaterThanOrEqual(44);

    for (const lm of publicLandmarks) {
      const fact = LANDMARK_FACTS[lm.id];
      expect(fact, `Missing fact for landmark "${lm.id}" (${lm.name})`).toBeDefined();
      expect(fact.length, `Fact too short for "${lm.id}"`).toBeGreaterThanOrEqual(80);
      expect(fact.length, `Fact too long for "${lm.id}"`).toBeLessThanOrEqual(320);
    }
  });

  it('keeps the Jan 8 surprise 100% secret with zero spoilers', () => {
    expect(LANDMARK_FACTS.sorpresa).toBeUndefined();
    expect(factForLandmark('sorpresa')).toBeNull();

    const jan8Facts = factsForDay(DAY_BY_DATE['2027-01-08']);
    expect(jan8Facts.some((f) => f.landmarkId === 'sorpresa')).toBe(false);
    const joined = jan8Facts.map((f) => f.fact.toLowerCase()).join(' ');
    expect(joined).not.toContain('mozart');
    expect(joined).not.toContain('candlelight');
  });

  it('provides ordered, deduplicated facts for every single day of the 16-day trip and bonus combos', () => {
    for (const day of ALL_DAYS) {
      const facts = factsForDay(day);
      expect(facts.length, `Expected >= 1 fact on ${day.date}`).toBeGreaterThanOrEqual(1);
      const ids = facts.map((f) => f.landmarkId);
      expect(new Set(ids).size).toBe(ids.length);
    }
    // Today Dec 26 leads with the 1944 Nutcracker / 1945 UN Charter at War Memorial Opera House.
    expect(factsForDay(DAY_BY_DATE['2026-12-26'])[0].landmarkId).toBe('opera');
    // Dec 28 leads with John's Grill (1908 / Maltese Falcon).
    expect(factsForDay(DAY_BY_DATE['2026-12-28'])[0].landmarkId).toBe('johns');
    expect(factsForDay(DAY_BY_DATE['2026-12-28'])[0].fact).toContain('Halcón Maltés');
    // Dec 27 consolidated day leads with Ferry Building and includes Ghirardelli (Lima) + Trader Joe's.
    const dec27Facts = factsForDay(DAY_BY_DATE['2026-12-27']);
    const dec27Ids = dec27Facts.map((f) => f.landmarkId);
    expect(dec27Ids[0]).toBe('ferry');
    expect(dec27Ids).toEqual(expect.arrayContaining(['cityhall', 'ferry', 'pier39', 'ghirardelli', 'traderjoes', 'home']));
    expect(dec27Facts.find((f) => f.landmarkId === 'ghirardelli')?.fact).toContain('Lima');
    expect(DAY_BY_DATE['2026-12-27-power']).toBeUndefined();
  });

  it('covers out-of-home Plan B spots', () => {
    const outOfHome = PLAN_B.filter((p) => p.id !== 'depa');
    for (const spot of outOfHome) {
      expect(PLAN_B_FACTS[spot.id], `Missing Plan B fact for "${spot.id}"`).toBeDefined();
    }
  });
});
