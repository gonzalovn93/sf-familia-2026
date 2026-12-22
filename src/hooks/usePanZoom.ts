import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { easeInOut, type Bounds } from '../lib/geometry';

export interface ViewT {
  x: number;
  y: number;
  k: number;
}

export interface Padding {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

interface Options {
  contentW: number;
  contentH: number;
  /** Called on any direct user gesture (used to stop the auto tour). */
  onUserGesture?: () => void;
}

/**
 * Pan / pinch / wheel / keyboard zoom for an <svg> whose content lives in a
 * `contentW × contentH` coordinate space. Works with mouse, touch and pen.
 */
export function usePanZoom({ contentW, contentH, onUserGesture }: Options) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const sizeRef = useRef(size);
  const [view, setView] = useState<ViewT>({ x: 0, y: 0, k: 0.4 });
  const viewRef = useRef(view);
  const animRef = useRef(0);
  const movedRef = useRef(false);
  const gestureRef = useRef(onUserGesture);
  gestureRef.current = onUserGesture;

  const limits = useCallback(() => {
    const { w, h } = sizeRef.current;
    const fitK = w && h ? Math.min(w / contentW, h / contentH) : 0.4;
    return { fitK, minK: fitK * 0.6, maxK: Math.max(fitK * 9, 3.2) };
  }, [contentW, contentH]);

  const clamp = useCallback(
    (v: ViewT): ViewT => {
      const { w, h } = sizeRef.current;
      const { minK, maxK } = limits();
      const k = Math.min(maxK, Math.max(minK, v.k));
      const x = Math.min(w / 2, Math.max(w / 2 - contentW * k, v.x));
      const y = Math.min(h / 2, Math.max(h / 2 - contentH * k, v.y));
      return { x, y, k };
    },
    [contentW, contentH, limits],
  );

  const apply = useCallback(
    (v: ViewT) => {
      const c = clamp(v);
      viewRef.current = c;
      setView(c);
    },
    [clamp],
  );

  const stopAnim = () => cancelAnimationFrame(animRef.current);

  const animateTo = useCallback(
    (target: ViewT, ms = 750) => {
      stopAnim();
      const to = clamp(target);
      const from = viewRef.current;
      const { w, h } = sizeRef.current;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce || ms <= 0 || !w) return apply(to);
      // Interpolate the map point at the screen center + log-scale zoom (feels natural).
      const c0 = { x: (w / 2 - from.x) / from.k, y: (h / 2 - from.y) / from.k };
      const c1 = { x: (w / 2 - to.x) / to.k, y: (h / 2 - to.y) / to.k };
      const t0 = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / ms);
        const e = easeInOut(t);
        const k = from.k * Math.pow(to.k / from.k, e);
        const cx = c0.x + (c1.x - c0.x) * e;
        const cy = c0.y + (c1.y - c0.y) * e;
        const v = { x: w / 2 - cx * k, y: h / 2 - cy * k, k };
        viewRef.current = v;
        setView(v);
        if (t < 1) animRef.current = requestAnimationFrame(step);
      };
      animRef.current = requestAnimationFrame(step);
    },
    [apply, clamp],
  );

  const fitBounds = useCallback(
    (b: Bounds, pad: Padding, opts: { maxK?: number; minK?: number; ms?: number } = {}) => {
      const { w, h } = sizeRef.current;
      if (!w || !h) return;
      const { fitK } = limits();
      const bw = Math.max(1, b.maxX - b.minX);
      const bh = Math.max(1, b.maxY - b.minY);
      const availW = Math.max(60, w - pad.left - pad.right);
      const availH = Math.max(60, h - pad.top - pad.bottom);
      let k = Math.min(availW / bw, availH / bh);
      k = Math.max(opts.minK ?? fitK, Math.min(opts.maxK ?? fitK * 7, k));
      const cx = (b.minX + b.maxX) / 2;
      const cy = (b.minY + b.maxY) / 2;
      const target = { k, x: pad.left + availW / 2 - cx * k, y: pad.top + availH / 2 - cy * k };
      animateTo(target, opts.ms ?? 800);
    },
    [animateTo, limits],
  );

  const fitAll = useCallback(
    (ms = 700) => {
      const { w, h } = sizeRef.current;
      if (!w || !h) return;
      const { fitK } = limits();
      const k = fitK * 0.98;
      animateTo({ k, x: (w - contentW * k) / 2, y: (h - contentH * k) / 2 }, ms);
    },
    [animateTo, contentW, contentH, limits],
  );

  const zoomAt = useCallback(
    (factor: number, px: number, py: number, ms = 0) => {
      const v = viewRef.current;
      const { minK, maxK } = limits();
      const k = Math.min(maxK, Math.max(minK, v.k * factor));
      const target = { k, x: px - (px - v.x) * (k / v.k), y: py - (py - v.y) * (k / v.k) };
      if (ms) animateTo(target, ms);
      else {
        stopAnim();
        apply(target);
      }
    },
    [animateTo, apply, limits],
  );

  const zoomCenter = useCallback(
    (factor: number) => zoomAt(factor, sizeRef.current.w / 2, sizeRef.current.h / 2, 300),
    [zoomAt],
  );

  // --- Size tracking -------------------------------------------------------
  useEffect(() => {
    const el = svgRef.current?.parentElement;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      const s = { w: Math.round(r.width), h: Math.round(r.height) };
      if (s.w === sizeRef.current.w && s.h === sizeRef.current.h) return;
      sizeRef.current = s;
      setSize(s);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // --- Pointer gestures (pan + pinch) --------------------------------------
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const pts = new Map<number, { x: number; y: number }>();
    let start: { v: ViewT; pts: Map<number, { x: number; y: number }> } | null = null;
    let downAt = { x: 0, y: 0 };
    let lastTap = { t: 0, x: 0, y: 0 };

    const pos = (e: PointerEvent) => {
      const r = svg.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const resetStart = () => {
      start = { v: { ...viewRef.current }, pts: new Map(pts) };
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      stopAnim();
      if (pts.size === 0) {
        movedRef.current = false;
        downAt = pos(e);
        gestureRef.current?.();
      }
      pts.set(e.pointerId, pos(e));
      resetStart();
      if (pts.size === 1) {
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!pts.has(e.pointerId) || !start) return;
      pts.set(e.pointerId, pos(e));
      const ids = [...pts.keys()];
      if (ids.length === 1) {
        const p = pts.get(ids[0])!;
        const p0 = start.pts.get(ids[0])!;
        const dx = p.x - p0.x;
        const dy = p.y - p0.y;
        if (!movedRef.current && Math.hypot(p.x - downAt.x, p.y - downAt.y) < 6) return;
        movedRef.current = true;
        apply({ ...start.v, x: start.v.x + dx, y: start.v.y + dy });
      } else {
        const [a, b] = ids;
        const pa = pts.get(a)!;
        const pb = pts.get(b)!;
        const a0 = start.pts.get(a);
        const b0 = start.pts.get(b);
        if (!a0 || !b0) return resetStart();
        const d0 = Math.hypot(a0.x - b0.x, a0.y - b0.y) || 1;
        const d1 = Math.hypot(pa.x - pb.x, pa.y - pb.y);
        const m0 = { x: (a0.x + b0.x) / 2, y: (a0.y + b0.y) / 2 };
        const m1 = { x: (pa.x + pb.x) / 2, y: (pa.y + pb.y) / 2 };
        const { minK, maxK } = limits();
        const k = Math.min(maxK, Math.max(minK, start.v.k * (d1 / d0)));
        const mx = (m0.x - start.v.x) / start.v.k;
        const my = (m0.y - start.v.y) / start.v.k;
        movedRef.current = true;
        apply({ k, x: m1.x - mx * k, y: m1.y - my * k });
      }
    };

    const onUp = (e: PointerEvent) => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
      resetStart();
      if (pts.size === 0) {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        // Double-tap / double-click on empty map → zoom in.
        const target = e.target as Element | null;
        if (!movedRef.current && !target?.closest?.('[data-landmark]')) {
          const p = pos(e);
          const now = performance.now();
          if (now - lastTap.t < 320 && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < 30) {
            zoomAt(1.8, p.x, p.y, 320);
            lastTap = { t: 0, x: 0, y: 0 };
          } else lastTap = { t: now, x: p.x, y: p.y };
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      gestureRef.current?.();
      const r = svg.getBoundingClientRect();
      const factor = Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : 0.0022));
      zoomAt(factor, e.clientX - r.left, e.clientY - r.top);
    };

    svg.addEventListener('pointerdown', onDown);
    svg.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      svg.removeEventListener('pointerdown', onDown);
      svg.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [apply, limits, zoomAt]);

  useEffect(() => () => cancelAnimationFrame(animRef.current), []);

  const onKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const v = viewRef.current;
      const step = 70;
      const map: Record<string, () => void> = {
        '+': () => zoomCenter(1.4),
        '=': () => zoomCenter(1.4),
        '-': () => zoomCenter(1 / 1.4),
        _: () => zoomCenter(1 / 1.4),
        '0': () => fitAll(),
        ArrowLeft: () => animateTo({ ...v, x: v.x + step }, 160),
        ArrowRight: () => animateTo({ ...v, x: v.x - step }, 160),
        ArrowUp: () => animateTo({ ...v, y: v.y + step }, 160),
        ArrowDown: () => animateTo({ ...v, y: v.y - step }, 160),
      };
      const fn = map[e.key];
      if (fn) {
        e.preventDefault();
        gestureRef.current?.();
        fn();
      }
    },
    [animateTo, fitAll, zoomCenter],
  );

  /** Swallow the click that ends a drag so pins don't open by accident. */
  const onClickCapture = useCallback((e: MouseEvent) => {
    if (movedRef.current) {
      e.stopPropagation();
      e.preventDefault();
    }
  }, []);

  return { svgRef, size, view, viewRef, fitBounds, fitAll, zoomCenter, onKeyDown, onClickCapture, limits };
}
