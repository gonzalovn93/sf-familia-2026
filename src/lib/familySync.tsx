import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SUPABASE_CONFIG } from '../config/cloudConfig';
import { useLocalStorage } from '../hooks/useLocalStorage';

export type CoupleId = 'pilar-rolando' | 'julio-anamaria';
export type SyncScope = 'visited' | `checklist:${CoupleId}`;

export const COUPLES: { id: CoupleId; label: string; short: string; emoji: string }[] = [
  { id: 'pilar-rolando', label: 'Pilar & Rolando', short: 'Pilar y Rolando', emoji: '👫' },
  { id: 'julio-anamaria', label: 'Julio & Ana Maria', short: 'Julio y Ana Maria', emoji: '👫' },
];

export type SyncStatus = 'synced' | 'syncing' | 'offline' | 'local';

export interface PendingMutation {
  scope: SyncScope;
  itemKey: string;
  active: boolean;
}

interface SupabaseMarkRow {
  scope: SyncScope;
  item_key: string;
}

export function buildDeleteMarkUrl(baseUrl: string, room: string, scope: SyncScope, itemKey: string): string {
  const clean = baseUrl.replace(/\/+$/, '');
  return `${clean}/rest/v1/sf_familia_marks?room=eq.${encodeURIComponent(room)}&scope=eq.${encodeURIComponent(scope)}&item_key=eq.${encodeURIComponent(itemKey)}`;
}

function resolveInitialCouple(): CoupleId | null {
  if (typeof window === 'undefined') return null;
  const p = new URLSearchParams(window.location.search).get('pareja')?.toLowerCase();
  if (p === 'pilar' || p === 'pilar-rolando') return 'pilar-rolando';
  if (p === 'julio' || p === 'julio-anamaria') return 'julio-anamaria';
  return null;
}

function resolveRoom(): string | null {
  if (typeof window === 'undefined') return SUPABASE_CONFIG.defaultRoom;
  const params = new URLSearchParams(window.location.search);
  if (params.get('nosync') === '1') return null;
  try {
    if (sessionStorage.getItem('e2e-init') === '1' && !params.get('sala')) return null;
  } catch {
    /* ignore private storage errors */
  }
  const urlRoom = params.get('sala')?.trim();
  if (urlRoom && /^[a-zA-Z0-9_-]{6,40}$/.test(urlRoom)) {
    try {
      localStorage.setItem('sfv-room', urlRoom);
    } catch {
      /* ignore */
    }
    return urlRoom;
  }
  try {
    const saved = localStorage.getItem('sfv-room');
    if (saved && /^[a-zA-Z0-9_-]{6,40}$/.test(saved)) return saved;
  } catch {
    /* ignore */
  }
  return SUPABASE_CONFIG.defaultRoom;
}

export function applyPendingMutations(
  baseVisited: string[],
  baseChecklists: Record<CoupleId, string[]>,
  queue: PendingMutation[],
): { visited: string[]; checklists: Record<CoupleId, string[]> } {
  const vSet = new Set(baseVisited);
  const cSets: Record<CoupleId, Set<string>> = {
    'pilar-rolando': new Set(baseChecklists['pilar-rolando']),
    'julio-anamaria': new Set(baseChecklists['julio-anamaria']),
  };
  for (const m of queue) {
    if (m.scope === 'visited') {
      if (m.active) vSet.add(m.itemKey);
      else vSet.delete(m.itemKey);
    } else {
      const couple = m.scope.replace('checklist:', '') as CoupleId;
      if (cSets[couple]) {
        if (m.active) cSets[couple].add(m.itemKey);
        else cSets[couple].delete(m.itemKey);
      }
    }
  }
  return {
    visited: [...vSet],
    checklists: {
      'pilar-rolando': [...cSets['pilar-rolando']],
      'julio-anamaria': [...cSets['julio-anamaria']],
    },
  };
}

function readLegacyChecklist(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const legacy = localStorage.getItem('sfv-checklist');
    return legacy ? (JSON.parse(legacy) as string[]) : [];
  } catch {
    return [];
  }
}

/**
 * Offline-first real-time family sync powered by Supabase (PostgREST + Realtime):
 * - Shared `visited` set for all 6 family members (Passport stamps + schedule stops).
 * - Separate packing checklists per couple (`Pilar & Rolando` and `Julio & Ana Maria`).
 * - Instant optimistic `localStorage` persistence + offline mutation queue.
 */
export function useFamilySync() {
  const [couple, setCoupleState] = useLocalStorage<CoupleId>('sfv-couple', resolveInitialCouple() ?? 'pilar-rolando');
  const [visitedList, setVisitedList] = useLocalStorage<string[]>('sfv-visited', []);
  const [pilarList, setPilarList] = useLocalStorage<string[]>('sfv-checklist-pilar-rolando', readLegacyChecklist());
  const [julioList, setJulioList] = useLocalStorage<string[]>('sfv-checklist-julio-anamaria', []);
  const [queue, setQueue] = useLocalStorage<PendingMutation[]>('sfv-sync-queue', []);

  const sbUrl = SUPABASE_CONFIG.supabaseUrl.replace(/\/+$/, '');
  const sbKey = SUPABASE_CONFIG.supabaseAnonKey.trim();
  const room = useMemo(resolveRoom, []);
  const cloudEnabled = Boolean(sbUrl && sbKey && room);

  const [status, setStatus] = useState<SyncStatus>(() => {
    if (!cloudEnabled) return 'local';
    return typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'syncing';
  });

  const queueRef = useRef(queue);
  queueRef.current = queue;
  const localRef = useRef({ visitedList, pilarList, julioList });
  localRef.current = { visitedList, pilarList, julioList };
  const flushingRef = useRef(false);
  const seededRef = useRef(false);
  const wsRef = useRef<WebSocket | null>(null);
  const wsJoinedRef = useRef(false);

  useEffect(() => {
    const fromUrl = resolveInitialCouple();
    if (fromUrl) setCoupleState(fromUrl);
  }, [setCoupleState]);

  const applyRemoteRows = useCallback(
    (rows: SupabaseMarkRow[]) => {
      const remoteVisited: string[] = [];
      const remoteChecklists: Record<CoupleId, string[]> = {
        'pilar-rolando': [],
        'julio-anamaria': [],
      };
      for (const r of rows) {
        if (r.scope === 'visited') remoteVisited.push(r.item_key);
        else if (r.scope === 'checklist:pilar-rolando') remoteChecklists['pilar-rolando'].push(r.item_key);
        else if (r.scope === 'checklist:julio-anamaria') remoteChecklists['julio-anamaria'].push(r.item_key);
      }

      // First connect: merge any local marks made before going online so nothing is lost.
      const extraMutations: PendingMutation[] = [];
      if (!seededRef.current) {
        seededRef.current = true;
        for (const k of localRef.current.visitedList) {
          if (!remoteVisited.includes(k)) extraMutations.push({ scope: 'visited', itemKey: k, active: true });
        }
        for (const k of localRef.current.pilarList) {
          if (!remoteChecklists['pilar-rolando'].includes(k)) {
            extraMutations.push({ scope: 'checklist:pilar-rolando', itemKey: k, active: true });
          }
        }
        for (const k of localRef.current.julioList) {
          if (!remoteChecklists['julio-anamaria'].includes(k)) {
            extraMutations.push({ scope: 'checklist:julio-anamaria', itemKey: k, active: true });
          }
        }
      }

      const combinedQueue = extraMutations.length ? [...queueRef.current, ...extraMutations] : queueRef.current;
      if (extraMutations.length) setQueue(combinedQueue);

      const merged = applyPendingMutations(remoteVisited, remoteChecklists, combinedQueue);
      setVisitedList(merged.visited);
      setPilarList(merged.checklists['pilar-rolando']);
      setJulioList(merged.checklists['julio-anamaria']);
    },
    [setJulioList, setPilarList, setQueue, setVisitedList],
  );

  const flushQueue = useCallback(async () => {
    if (!cloudEnabled || !room || flushingRef.current) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setStatus('offline');
      return;
    }
    const snapshot = queueRef.current;
    if (snapshot.length === 0) return;

    flushingRef.current = true;
    setStatus('syncing');
    const authHeaders = {
      apikey: sbKey,
      Authorization: `Bearer ${sbKey}`,
    };

    try {
      const toUpsert = snapshot
        .filter((m) => m.active)
        .map((m) => ({ room, scope: m.scope, item_key: m.itemKey }));

      if (toUpsert.length > 0) {
        const res = await fetch(`${sbUrl}/rest/v1/sf_familia_marks?on_conflict=room,scope,item_key`, {
          method: 'POST',
          headers: {
            ...authHeaders,
            'Content-Type': 'application/json',
            Prefer: 'resolution=merge-duplicates,return=minimal',
          },
          body: JSON.stringify(toUpsert),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      }

      for (const m of snapshot.filter((x) => !x.active)) {
        const res = await fetch(buildDeleteMarkUrl(sbUrl, room, m.scope, m.itemKey), {
          method: 'DELETE',
          headers: authHeaders,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      }

      setQueue((curr) => curr.slice(snapshot.length));
      setStatus('synced');

      // Notify all other open family phones immediately (~40ms) over Realtime Broadcast.
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN && wsJoinedRef.current) {
        try {
          wsRef.current.send(
            JSON.stringify({
              topic: `realtime:sf_familia:${room}`,
              event: 'broadcast',
              payload: { type: 'broadcast', event: 'marks_changed', payload: { ts: Date.now() } },
              ref: String(Date.now()),
            }),
          );
        } catch {
          /* fallback poll handles any dropped socket */
        }
      }
    } catch {
      setStatus('offline');
    } finally {
      flushingRef.current = false;
    }
  }, [cloudEnabled, room, sbKey, sbUrl, setQueue]);

  const pullSnapshot = useCallback(async () => {
    if (!cloudEnabled || !room) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setStatus('offline');
      return;
    }
    try {
      const res = await fetch(
        `${sbUrl}/rest/v1/sf_familia_marks?room=eq.${encodeURIComponent(room)}&select=scope,item_key`,
        {
          headers: {
            apikey: sbKey,
            Authorization: `Bearer ${sbKey}`,
          },
          cache: 'no-store',
        },
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const rows = (await res.json()) as SupabaseMarkRow[];
      applyRemoteRows(Array.isArray(rows) ? rows : []);
      setStatus(queueRef.current.length > 0 ? 'syncing' : 'synced');
    } catch {
      setStatus('offline');
    }
  }, [applyRemoteRows, cloudEnabled, room, sbKey, sbUrl]);

  useEffect(() => {
    if (cloudEnabled && queue.length > 0) {
      void flushQueue();
    }
  }, [cloudEnabled, queue, flushQueue]);

  // Initial fetch + Supabase Realtime WebSocket + foreground/online resync.
  useEffect(() => {
    if (!cloudEnabled || !room) {
      setStatus('local');
      return;
    }

    const topic = `realtime:sf_familia:${room}`;
    let ws: WebSocket | null = null;
    let hbTimer: number | null = null;
    let pollTimer: number | null = null;
    let cancelled = false;

    const connectRealtime = () => {
      if (cancelled || typeof WebSocket === 'undefined') return;
      if (typeof navigator !== 'undefined' && !navigator.onLine) return;
      wsJoinedRef.current = false;
      try {
        ws?.close();
      } catch {
        /* ignore */
      }
      try {
        const wsBase = sbUrl.replace(/^http/, 'ws');
        ws = new WebSocket(`${wsBase}/realtime/v1/websocket?apikey=${encodeURIComponent(sbKey)}&vsn=1.0.0`);
        wsRef.current = ws;
        ws.onopen = () => {
          if (cancelled || !ws) return;
          ws.send(
            JSON.stringify({
              topic,
              event: 'phx_join',
              payload: {
                config: {
                  broadcast: { self: false, ack: false },
                  presence: { key: '' },
                  postgres_changes: [
                    { event: '*', schema: 'public', table: 'sf_familia_marks', filter: `room=eq.${room}` },
                  ],
                },
              },
              ref: '1',
            }),
          );
        };
        ws.onmessage = (ev) => {
          if (cancelled) return;
          try {
            const msg = JSON.parse(String(ev.data)) as { event?: string; ref?: string };
            if (msg.event === 'phx_reply' && msg.ref === '1') {
              wsJoinedRef.current = true;
            } else if (msg.event === 'broadcast' || msg.event === 'postgres_changes') {
              void pullSnapshot();
            }
          } catch {
            /* ignore malformed frames */
          }
        };
        ws.onerror = () => {
          if (wsRef.current === ws) {
            wsJoinedRef.current = false;
            wsRef.current = null;
          }
          try {
            ws?.close();
          } catch {
            /* ignore */
          }
          ws = null;
        };
        ws.onclose = () => {
          if (wsRef.current === ws) {
            wsJoinedRef.current = false;
            wsRef.current = null;
          }
          ws = null;
        };
      } catch {
        ws = null;
        wsRef.current = null;
      }
    };

    void pullSnapshot().then(() => {
      if (!cancelled) void flushQueue();
    });
    connectRealtime();

    hbTimer = window.setInterval(() => {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(Date.now()) }));
      }
    }, 25_000);

    // Fallback poll every 15s when visible (handles mobile browser sleep/wake cleanly).
    pollTimer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void flushQueue();
        void pullSnapshot();
      }
    }, 15_000);

    const onOnline = () => {
      void flushQueue().then(() => pullSnapshot());
      connectRealtime();
    };
    const onOffline = () => setStatus('offline');
    const onVis = () => {
      if (document.visibilityState === 'visible') {
        void flushQueue().then(() => pullSnapshot());
        if (!ws) connectRealtime();
      }
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    document.addEventListener('visibilitychange', onVis);

    return () => {
      cancelled = true;
      wsJoinedRef.current = false;
      wsRef.current = null;
      try {
        ws?.close();
      } catch {
        /* ignore */
      }
      if (hbTimer) window.clearInterval(hbTimer);
      if (pollTimer) window.clearInterval(pollTimer);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [cloudEnabled, room, sbKey, sbUrl, pullSnapshot, flushQueue]);

  const enqueue = useCallback(
    (m: PendingMutation) => {
      if (!cloudEnabled) return;
      setQueue((prev) => [...prev.filter((x) => !(x.scope === m.scope && x.itemKey === m.itemKey)), m]);
    },
    [cloudEnabled, setQueue],
  );

  const hasVisited = useCallback((key: string) => visitedList.includes(key), [visitedList]);

  const toggleVisited = useCallback(
    (key: string) => {
      const turningOn = !visitedList.includes(key);
      setVisitedList((prev) => (turningOn ? (prev.includes(key) ? prev : [...prev, key]) : prev.filter((x) => x !== key)));
      enqueue({ scope: 'visited', itemKey: key, active: turningOn });
      return turningOn;
    },
    [enqueue, setVisitedList, visitedList],
  );

  const checklistsByCouple: Record<CoupleId, string[]> = useMemo(
    () => ({
      'pilar-rolando': pilarList,
      'julio-anamaria': julioList,
    }),
    [pilarList, julioList],
  );

  const toggleChecklist = useCallback(
    (itemId: string, targetCouple: CoupleId = couple) => {
      const setter = targetCouple === 'pilar-rolando' ? setPilarList : setJulioList;
      const list = targetCouple === 'pilar-rolando' ? pilarList : julioList;
      const turningOn = !list.includes(itemId);
      setter((prev) => (turningOn ? (prev.includes(itemId) ? prev : [...prev, itemId]) : prev.filter((x) => x !== itemId)));
      enqueue({ scope: `checklist:${targetCouple}`, itemKey: itemId, active: turningOn });
    },
    [couple, enqueue, julioList, pilarList, setJulioList, setPilarList],
  );

  return {
    status,
    cloudEnabled,
    visited: { list: visitedList, has: hasVisited, toggle: toggleVisited },
    couple,
    setCouple: setCoupleState,
    checkedForActiveCouple: checklistsByCouple[couple],
    checklistsByCouple,
    toggleChecklist,
  };
}
