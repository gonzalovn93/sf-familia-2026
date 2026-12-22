import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { LANDMARK_BY_ID, pointOf, type TripDay } from '../../data/itinerary';
import { smoothPath, type Pt } from '../../lib/geometry';
import { VehicleSprite } from './Vehicles';

interface Props {
  day: TripDay;
  k: number;
  kRef: MutableRefObject<number>;
  playKey: number;
  onActive: (id: string | null) => void;
  onDone: () => void;
}

const PAUSE = 520;

/**
 * Animated dotted route from 150 Van Ness through each stop, revealed behind
 * Gonza & Anita's little cable car / family car as it travels.
 */
export default function RouteLayer({ day, k, kRef, playKey, onActive, onDone }: Props) {
  const ids = day.route;
  const points = useMemo<Pt[]>(() => ids.map((id) => pointOf(id)!).filter(Boolean), [ids]);
  const d = useMemo(() => smoothPath(points), [points]);
  const measureRef = useRef<SVGPathElement>(null);
  const maskRef = useRef<SVGPathElement>(null);
  const vehicleRef = useRef<SVGGElement>(null);
  const [flip, setFlip] = useState(false);
  const flipRef = useRef(false);
  const cb = useRef({ onActive, onDone });
  cb.current = { onActive, onDone };
  const maskId = `route-reveal-${day.date}`;

  useEffect(() => {
    const path = measureRef.current;
    const mask = maskRef.current;
    const veh = vehicleRef.current;
    if (!path || !mask || !veh) return;
    const len = path.getTotalLength();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    mask.style.strokeDasharray = `${len + 2}`;

    const place = (l: number) => {
      const p = path.getPointAtLength(l);
      const ahead = path.getPointAtLength(Math.min(len, l + 3));
      if (Math.abs(ahead.x - p.x) > 0.3) {
        const f = ahead.x < p.x;
        if (f !== flipRef.current) {
          flipRef.current = f;
          setFlip(f);
        }
      }
      veh.setAttribute('transform', `translate(${p.x},${p.y}) scale(${1 / kRef.current})`);
      mask.style.strokeDashoffset = `${len + 2 - l}`;
    };

    // Length along the path at which each route point is reached.
    const stepLen = 1.5;
    const samples = Math.max(2, Math.ceil(len / stepLen));
    const sPts: { x: number; y: number }[] = [];
    for (let i = 0; i <= samples; i++) sPts.push(path.getPointAtLength((i / samples) * len));
    let cursor = 0;
    const atLen: number[] = points.map((pt, idx) => {
      if (idx === 0) return 0;
      if (idx === points.length - 1) return len;
      let best = cursor;
      let bestD = Infinity;
      for (let j = cursor; j < sPts.length; j++) {
        const dd = Math.hypot(sPts[j].x - pt.x, sPts[j].y - pt.y);
        if (dd < bestD) {
          bestD = dd;
          best = j;
        }
        if (bestD < 1.2 && dd > 6) break;
      }
      cursor = best;
      return (best / samples) * len;
    });

    // Timeline: travel segments + a short pause at each real stop.
    const travelTotal = Math.min(5600, Math.max(2200, len * 2.1));
    type Seg = { from: number; to: number; dur: number; stop: string | null };
    const segs: Seg[] = [];
    for (let i = 1; i < points.length; i++) {
      const segLen = atLen[i] - atLen[i - 1];
      segs.push({ from: atLen[i - 1], to: atLen[i], dur: Math.max(260, (segLen / len) * travelTotal), stop: null });
      const id = ids[i];
      const isStop = !!LANDMARK_BY_ID[id] && i < points.length - 1;
      if (isStop) segs.push({ from: atLen[i], to: atLen[i], dur: PAUSE, stop: id });
    }

    if (reduce || len < 1) {
      place(len);
      cb.current.onActive(null);
      const t = window.setTimeout(() => cb.current.onDone(), 600);
      return () => window.clearTimeout(t);
    }

    let raf = 0;
    let lastStop: string | null = null;
    const t0 = performance.now() + 450; // let the camera arrive first
    const total = segs.reduce((s, g) => s + g.dur, 0);
    place(0);
    cb.current.onActive(null);

    const tick = (now: number) => {
      let t = Math.max(0, now - t0);
      if (t >= total) {
        place(len);
        cb.current.onActive(null);
        cb.current.onDone();
        return;
      }
      let seg = segs[0];
      for (const g of segs) {
        if (t <= g.dur) {
          seg = g;
          break;
        }
        t -= g.dur;
      }
      const e = seg.dur ? t / seg.dur : 1;
      const eased = e < 0.5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2;
      place(seg.from + (seg.to - seg.from) * eased);
      if (seg.stop !== lastStop) {
        if (seg.stop) cb.current.onActive(seg.stop);
        lastStop = seg.stop;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [d, playKey, points, ids, kRef]);

  // Keep the vehicle at a constant screen size while zooming.
  useEffect(() => {
    const veh = vehicleRef.current;
    if (!veh) return;
    const m = /translate\(([^)]+)\)/.exec(veh.getAttribute('transform') ?? '');
    if (m) veh.setAttribute('transform', `translate(${m[1]}) scale(${1 / k})`);
  }, [k]);

  const sw = 1 / k;
  return (
    <g className="route-layer">
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="-200" y="-200" width="1400" height="1900">
          <path ref={maskRef} d={d} stroke="#fff" strokeWidth={40 * sw} fill="none" strokeLinecap="round" />
        </mask>
      </defs>
      <path ref={measureRef} d={d} fill="none" stroke="none" />
      <g mask={`url(#${maskId})`}>
        <path d={d} fill="none" stroke="#FDF8EF" strokeWidth={10 * sw} strokeLinecap="round" strokeLinejoin="round" opacity=".9" />
        <path
          className="route-dots"
          d={d}
          fill="none"
          stroke="#B85332"
          strokeWidth={5 * sw}
          strokeLinecap="round"
          strokeDasharray={`0.1 ${11 * sw}`}
          style={{ ['--dash' as string]: `${11 * sw}` }}
        />
      </g>
      <g ref={vehicleRef} className="vehicle-wrap" pointerEvents="none">
        <VehicleSprite type={day.vehicle} flip={flip} />
      </g>
    </g>
  );
}
