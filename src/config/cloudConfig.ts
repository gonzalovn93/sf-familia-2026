/* ============================================================================
 *  Supabase configuration for live family sync (PostgREST + Realtime WebSocket).
 *  Safe to ship in static GitHub Pages because Postgres Row Level Security (RLS)
 *  restricts anon/publishable access strictly to valid boolean marks in
 *  `sf_familia_marks`.
 * ==========================================================================*/

export interface SupabaseCloudConfig {
  /** Supabase Project URL, e.g. "https://xyzcompany.supabase.co" */
  supabaseUrl: string;
  /** Supabase public publishable key */
  supabaseAnonKey: string;
  /** Shared room ID for Familia Vasquez de la Puente */
  defaultRoom: string;
}

export const SUPABASE_CONFIG: SupabaseCloudConfig = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL ?? 'https://sduvzdcgkqoonmbpeliy.supabase.co',
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY ?? 'sb_publishable_qItL-1zsFVal2FAw7pAwtQ_SJwJlCkX',
  defaultRoom: 'sf-vasquez-2026-7k9m',
};

export const CANONICAL_URL = 'https://gonzalovn93.github.io/sf-familia-2026/';
