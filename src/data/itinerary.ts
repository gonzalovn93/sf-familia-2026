/* ============================================================================
 *  Bienvenidos a San Francisco · Familia Vasquez de la Puente
 *  Navidad y Año Nuevo 2026/27 — single source of truth for the whole app.
 *
 *  ✏️  To edit the trip, only touch this file.
 *  - Landmark.lat/lng  → real coordinates (used for "Abrir en Google Maps").
 *  - Landmark.x/y      → position on the illustrated map (viewBox 1000 × 1500).
 *    The map is a storybook map, NOT to scale: SF is enlarged on purpose.
 * ==========================================================================*/

export type Category = 'ciudad' | 'carro' | 'casa';
export type Vehicle = 'cablecar' | 'car' | 'walk';
export type StampId =
  | 'cascanueces'
  | 'embarcadero'
  | 'aniversario'
  | 'juegos'
  | 'painted'
  | 'goldengate'
  | 'anionuevo'
  | 'muirwoods'
  | 'castello'
  | 'acuario'
  | 'cablecar'
  | 'galletas'
  | 'matri'
  | 'googleplex'
  | 'bakerbeach';

export interface Landmark {
  id: string;
  name: string;
  emoji: string;
  /** Short human address / hint shown under the name. */
  address?: string;
  /** Real coordinates. `null` = secret / still to confirm (no Maps button). */
  lat: number | null;
  lng: number | null;
  /** Illustrated-map coordinates (viewBox 0 0 1000 1500). */
  x: number;
  y: number;
}

export interface ScheduleTransport {
  mode: 'walk' | 'taxi' | 'flex';
  /** Short human transport & distance cue (e.g. when to take a taxi/Uber vs short walk). */
  label: string;
}

export interface ScheduleItem {
  time: string;
  text: string;
  /** Landmark ids for this item (each gets its own "Abrir en Google Maps"). */
  places?: string[];
  /** Optional mobility/distance cue indicating short walk vs taxi/Uber. */
  transport?: ScheduleTransport;
  note?: string;
  /** Marking this item as visited also stamps this passport stamp. */
  stamp?: StampId;
  /** Shows the interactive mystery card instead of plain text details. */
  surprise?: boolean;
}

export interface TripDay {
  date: string; // ISO yyyy-mm-dd (or slug for bonus combo days)
  label: string; // 'Sáb 26 Dic'
  short: string; // '26 Dic'
  weekday: string; // 'Sáb'
  emoji: string;
  title: string;
  category: Category;
  badge?: string;
  vehicle: Vehicle;
  quienes: string;
  schedule: ScheduleItem[];
  ojo?: string;
  /** Ordered path for the map tour: landmark ids and waypoint ids. */
  route: string[];
  finalMessage?: string;
  /** Marks an optional bonus/combo day that does not displace the 16 calendar days. */
  isExtra?: boolean;
  /** Places the bonus pill right after this date in the map day strip. */
  afterDate?: string;
}

export const TRIP_TITLE = 'Bienvenidos a San Francisco';
export const FAMILY = 'Familia Vasquez de la Puente';
export const SEASON = 'Navidad y Año Nuevo 2026/27';
export const HOSTS = 'Gonza y Anita';
export const PARENTS = 'Pilar & Rolando · Julio & Ana Maria';
export const HOME_ADDRESS = '150 Van Ness Ave · Hayes Valley / Civic Center';
export const GOLDEN_RULE = 'Nada es obligatorio: si un día quieren descansar, descansamos.';
export const FINAL_MESSAGE =
  'Gracias por venir, papás. Esta casa siempre es su casa. Los queremos mucho, Gonza y Anita.';
export const SURPRISE_TEXT = '🤫 No les contamos más — ¡se revela el 8 de enero!';

export const CATEGORY_INFO: Record<Category, { label: string; short: string; emoji: string; color: string }> = {
  ciudad: { label: 'En la ciudad', short: 'Ciudad', emoji: '🟢', color: '#144237' },
  carro: { label: 'Salida en carro / lejos', short: 'En carro', emoji: '🟡', color: '#D9A441' },
  casa: { label: 'En casa / tranquilo', short: 'En casa', emoji: '🟠', color: '#B85332' },
};

/* ----------------------------------------------------------------------------
 *  🎁 SORPRESA (8 Ene, 6:00pm) — only the venue is shown, never the details.
 *  Fill in the real venue once confirmed (name, address, lat, lng) and the
 *  "Abrir en Google Maps" button appears automatically.
 * --------------------------------------------------------------------------*/
export const SURPRISE_VENUE: Landmark = {
  id: 'sorpresa',
  name: 'Lugar sorpresa',
  emoji: '🎁',
  address: 'Ubicación por confirmar',
  lat: null,
  lng: null,
  x: 540,
  y: 720,
};

export const LANDMARKS: Landmark[] = [
  // --- Home -----------------------------------------------------------------
  { id: 'home', name: 'Nuestro depa · 150 Van Ness', emoji: '🏠', address: '150 Van Ness Ave, San Francisco', lat: 37.7766, lng: -122.4195, x: 410, y: 712 },

  // --- Civic Center / Hayes Valley -----------------------------------------
  { id: 'cityhall', name: 'City Hall · Civic Center', emoji: '🏛️', address: '1 Dr Carlton B Goodlett Pl', lat: 37.7793, lng: -122.4193, x: 442, y: 676 },
  { id: 'opera', name: 'War Memorial Opera House (Ballet)', emoji: '🩰', address: '301 Van Ness Ave', lat: 37.7781, lng: -122.421, x: 392, y: 680 },
  { id: 'hayes', name: 'Hayes Valley', emoji: '☕', address: "Patricia's Green, Hayes St & Octavia", lat: 37.7764, lng: -122.4243, x: 358, y: 724 },
  { id: 'amano', name: 'A Mano', emoji: '🍝', address: '450 Hayes St', lat: 37.7767, lng: -122.4247, x: 376, y: 752 },
  { id: 'stmary', name: "Catedral St. Mary's (misa)", emoji: '⛪', address: '1111 Gough St', lat: 37.7843, lng: -122.4256, x: 372, y: 640 },
  { id: 'painted', name: 'Painted Ladies · Alamo Square', emoji: '🏘️', address: 'Steiner St & Hayes St', lat: 37.7762, lng: -122.4328, x: 322, y: 690 },
  { id: 'panhandle', name: 'The Panhandle', emoji: '🌳', address: 'Panhandle Park, Oak St & Fell St', lat: 37.7726, lng: -122.444, x: 296, y: 732 },

  // --- Golden Gate Park -------------------------------------------------------
  { id: 'teagarden', name: 'Japanese Tea Garden', emoji: '⛩️', address: '75 Hagiwara Tea Garden Dr', lat: 37.7702, lng: -122.4703, x: 168, y: 738 },
  { id: 'concourse', name: 'Music Concourse', emoji: '🎶', address: 'Golden Gate Park', lat: 37.7714, lng: -122.4686, x: 206, y: 766 },
  { id: 'calacademy', name: 'California Academy of Sciences', emoji: '🐠', address: '55 Music Concourse Dr', lat: 37.7699, lng: -122.4661, x: 246, y: 742 },

  // --- Downtown / Union Square / Chinatown ----------------------------------
  { id: 'unionsq', name: 'Union Square · Árbol y patinaje', emoji: '🎄', address: 'Union Square', lat: 37.788, lng: -122.4075, x: 468, y: 634 },
  { id: 'johns', name: "John's Grill", emoji: '🥂', address: '63 Ellis St', lat: 37.7853, lng: -122.4078, x: 456, y: 668 },
  { id: 'cablecar', name: 'Cable Car Powell-Hyde', emoji: '🚋', address: 'Powell St & Market St (inicio)', lat: 37.7847, lng: -122.4077, x: 424, y: 652 },
  { id: 'macys', name: "Macy's Union Square", emoji: '🛍️', address: '170 O\u2019Farrell St', lat: 37.7869, lng: -122.4072, x: 502, y: 646 },
  { id: 'ross', name: 'Ross (Market St)', emoji: '👗', address: '799 Market St', lat: 37.7847, lng: -122.4065, x: 486, y: 680 },
  { id: 'target', name: 'Target (Metreon, junto a Market St)', emoji: '🎯', address: '789 Mission St', lat: 37.7841, lng: -122.4032, x: 522, y: 684 },
  { id: 'dragongate', name: 'Dragon Gate · Grant Ave', emoji: '🐉', address: 'Grant Ave & Bush St', lat: 37.7906, lng: -122.4056, x: 498, y: 610 },
  { id: 'fortune', name: 'Golden Gate Fortune Cookie Factory', emoji: '🥠', address: '56 Ross Alley', lat: 37.7955, lng: -122.4073, x: 470, y: 584 },
  { id: 'grace', name: 'Grace Cathedral · World Tree of Hope', emoji: '⛪', address: '1100 California St', lat: 37.7919, lng: -122.4129, x: 424, y: 606 },

  // --- North Beach / Waterfront ---------------------------------------------
  { id: 'washsq', name: 'North Beach · Washington Square', emoji: '🇮🇹', address: 'Washington Square Park', lat: 37.8008, lng: -122.41, x: 452, y: 552 },
  { id: 'lombard', name: 'Lombard Street', emoji: '🌸', address: '1070 Lombard St', lat: 37.8021, lng: -122.4187, x: 406, y: 566 },
  { id: 'ghirardelli', name: 'Ghirardelli Square', emoji: '🍫', address: '900 North Point St', lat: 37.8059, lng: -122.4229, x: 384, y: 534 },
  { id: 'pier39', name: 'Pier 39 · lobos marinos', emoji: '🦭', address: 'Pier 39, Embarcadero', lat: 37.8087, lng: -122.4098, x: 478, y: 524 },
  { id: 'ferry', name: 'Ferry Building', emoji: '🕰️', address: '1 Ferry Building', lat: 37.7955, lng: -122.3937, x: 548, y: 592 },

  // --- Presidio / Golden Gate -----------------------------------------------
  { id: 'palace', name: 'Palace of Fine Arts', emoji: '🏛️', address: '3601 Lyon St', lat: 37.8029, lng: -122.4484, x: 336, y: 556 },
  { id: 'presidio', name: 'Presidio · Tunnel Tops', emoji: '🌲', address: '210 Lincoln Blvd', lat: 37.8022, lng: -122.4551, x: 286, y: 566 },
  { id: 'ggbridge', name: 'Golden Gate Bridge', emoji: '🌉', address: 'Golden Gate Bridge Welcome Center', lat: 37.8078, lng: -122.475, x: 240, y: 548 },
  { id: 'bakerbeach', name: 'Baker Beach', emoji: '🏖️', address: 'Baker Beach, Presidio', lat: 37.7936, lng: -122.4836, x: 176, y: 588 },

  // --- Errands --------------------------------------------------------------
  { id: 'traderjoes', name: "Trader Joe's (Laguna St)", emoji: '🛒', address: '788 Laguna St', lat: 37.7796, lng: -122.4265, x: 356, y: 682 },
  { id: 'costco', name: 'Costco (10th St)', emoji: '📦', address: '450 10th St', lat: 37.77, lng: -122.4101, x: 450, y: 774 },

  // --- Soccer ---------------------------------------------------------------
  { id: 'crocker', name: 'Crocker Amazon · Fútbol', emoji: '⚽', address: '799 Moscow St', lat: 37.7159, lng: -122.4363, x: 352, y: 962 },

  // --- North Bay ------------------------------------------------------------
  { id: 'muirwoods', name: 'Muir Woods', emoji: '🌲', address: '1 Muir Woods Rd, Mill Valley', lat: 37.8912, lng: -122.5719, x: 140, y: 300 },
  { id: 'sausalito', name: 'Sausalito', emoji: '⛵', address: 'Bridgeway, Sausalito', lat: 37.8591, lng: -122.4853, x: 300, y: 382 },
  { id: 'castello', name: 'Castello di Amorosa', emoji: '🏰', address: '4045 St Helena Hwy, Calistoga', lat: 38.5584, lng: -122.5427, x: 800, y: 92 },
  { id: 'sonoma', name: 'Sonoma Plaza', emoji: '🍇', address: 'Sonoma Plaza, Sonoma', lat: 38.2933, lng: -122.4581, x: 598, y: 176 },
  { id: 'napaoutlets', name: 'Napa Premium Outlets', emoji: '🛍️', address: '629 Factory Stores Dr, Napa', lat: 38.3043, lng: -122.3045, x: 840, y: 238 },

  // --- East Bay -------------------------------------------------------------
  { id: 'boathouse', name: 'Berkeley Boathouse (Marina)', emoji: '🍳', address: '200 Marina Blvd, Berkeley', lat: 37.8659, lng: -122.3138, x: 806, y: 452 },
  { id: 'campanile', name: 'UC Berkeley · Campanile', emoji: '🎓', address: 'Sather Tower, UC Berkeley', lat: 37.8721, lng: -122.2578, x: 906, y: 430 },
  { id: 'ikea', name: 'IKEA Emeryville', emoji: '🛋️', address: '4400 Shellmound St, Emeryville', lat: 37.8316, lng: -122.2932, x: 836, y: 544 },
  { id: 'christlight', name: 'Catedral Christ the Light (Oakland)', emoji: '⛪', address: '2121 Harrison St, Oakland', lat: 37.8097, lng: -122.2633, x: 858, y: 628 },
  { id: 'lakemerritt', name: 'Lake Merritt', emoji: '🦢', address: 'Lake Merritt, Oakland', lat: 37.8027, lng: -122.258, x: 910, y: 668 },

  // --- Silicon Valley -------------------------------------------------------
  { id: 'googleplex', name: 'Googleplex (Mountain View)', emoji: '🚲', address: '1600 Amphitheatre Pkwy', lat: 37.422, lng: -122.0841, x: 692, y: 1392 },
  { id: 'chm', name: 'Computer History Museum', emoji: '💾', address: '1401 N Shoreline Blvd', lat: 37.4143, lng: -122.0775, x: 772, y: 1436 },
  { id: 'hoover', name: 'Stanford · Hoover Tower', emoji: '🗼', address: 'Hoover Tower, Stanford', lat: 37.4275, lng: -122.1667, x: 546, y: 1408 },

  SURPRISE_VENUE,
];

/** Invisible route helpers so road trips cross the real bridges. */
export const WAYPOINTS: Record<string, { x: number; y: number }> = {
  gg_s: { x: 226, y: 536 },
  gg_n: { x: 124, y: 452 },
  marin: { x: 250, y: 330 },
  hwy37: { x: 470, y: 262 },
  bb_w: { x: 574, y: 646 },
  bb_e: { x: 806, y: 604 },
  sf_south: { x: 560, y: 990 },
  pen_mid: { x: 570, y: 1200 },
};

export const LANDMARK_BY_ID: Record<string, Landmark> = Object.fromEntries(LANDMARKS.map((l) => [l.id, l]));

export function pointOf(id: string): { x: number; y: number } | undefined {
  return LANDMARK_BY_ID[id] ?? WAYPOINTS[id];
}

/* ----------------------------------------------------------------------------
 *  The 16 days
 * --------------------------------------------------------------------------*/
export const DAYS: TripDay[] = [
  {
    date: '2026-12-26', label: 'Sáb 26 Dic', short: '26 Dic', weekday: 'Sáb', emoji: '🩰',
    title: 'Conocemos la casa y el barrio',
    category: 'ciudad', vehicle: 'walk',
    quienes: 'Gonza, Anita, Pilar y Rolando',
    schedule: [
      { time: 'Mañana', text: 'Desayuno en casa o café en Hayes Valley', places: ['hayes'] },
      { time: 'Mañana', text: 'Depa (150 Van Ness) y alrededores', places: ['home'] },
      { time: 'Mediodía', text: 'Civic Center Plaza, City Hall por fuera y almuerzo por ahí', places: ['cityhall'] },
      { time: 'Tarde', text: 'Paseo por Hayes Valley', places: ['hayes'] },
      {
        time: '7:00pm', text: 'Ballet Cascanueces (Gonza, Anita, Pilar y Rolando)', places: ['opera'],
        note: 'Salimos 6:15pm con abrigo bonito · entradas ya compradas', stamp: 'cascanueces',
      },
    ],
    ojo: 'Sin despertador después del vuelo · zapatos cómodos para caminar, hace frío.',
    route: ['home', 'cityhall', 'hayes', 'opera', 'home'],
  },
  {
    date: '2026-12-27', label: 'Dom 27 Dic', short: '27 Dic', weekday: 'Dom', emoji: '🦭',
    title: 'Bahía, Ghirardelli, Waymo y los seis',
    category: 'ciudad', vehicle: 'car',
    quienes: 'Gonza, Anita, Pilar y Rolando de día · en la noche llegan Julio y Ana Maria 💛',
    schedule: [
      {
        time: 'Mañana', text: 'Brunch en casa', places: ['home'],
        note: 'Aprovechamos el domingo soleado antes de la lluvia para recorrer la bahía con caminatas cortas.',
      },
      {
        time: '1:10pm', text: 'Pasada rápida por City Hall y Civic Center Plaza (por fuera)', places: ['cityhall'],
        transport: { mode: 'walk', label: '🚶 Caminata corta · 4 min planos (~320 m desde el depa)' },
        note: 'Los domingos está cerrado por dentro: foto rápida a la cúpula dorada.',
      },
      {
        time: '1:35pm', text: 'Ferry Building: paseo frente a la bahía y algo rico al paso', places: ['ferry'],
        transport: { mode: 'taxi', label: '🚕 Taxi / Uber · 10–12 min (ahorra 3.1 km por Market St)' },
        note: '100% plano, bajo techo, con bancas y vista al Bay Bridge.',
      },
      {
        time: '2:30pm', text: "Embarcadero, Pier 39 y Fisherman's Wharf: lobos marinos", places: ['pier39'],
        transport: { mode: 'taxi', label: '🚕 Taxi / Uber (8 min) o F-Market · ahorra 2.4 km por Embarcadero' },
        note: 'Lobos marinos en el muelle K a pocos pasos planos y algo rico al paso.',
        stamp: 'embarcadero',
      },
      {
        time: '3:25pm', text: 'Ghirardelli Square (hasta las 4:30pm)', places: ['ghirardelli'],
        transport: { mode: 'flex', label: '🚕 Taxi / Uber (5 min) · chocolate caliente y descanso mirando la bahía' },
      },
      {
        time: '4:30pm', text: "Waymo a Trader Joe's (Laguna St) y regreso al depa 🤖🚗", places: ['traderjoes', 'home'],
        transport: { mode: 'taxi', label: "🤖 Waymo directo desde Ghirardelli → Trader Joe's (788 Laguna St) → 150 Van Ness" },
        note: 'Compras rápidas en Trader Joe’s y de vuelta calientitos al depa.',
      },
      { time: 'Noche', text: 'Llegan Julio y Ana Maria ✈️ y pizza night en el depa (por fin los seis juntos) 🍕', places: ['home'] },
    ],
    ojo: 'El Golden Gate Bridge (Palace, Crissy Field y miradores) queda para el Jue 31 Dic cerrando el año 🌉.',
    route: ['home', 'cityhall', 'ferry', 'pier39', 'ghirardelli', 'traderjoes', 'home'],
  },
  {
    date: '2026-12-28', label: 'Lun 28 Dic', short: '28 Dic', weekday: 'Lun', emoji: '🎉',
    title: 'Costco, Market St, Union Square y aniversario',
    category: 'ciudad', vehicle: 'car',
    quienes: 'Los papás en la mañana · los seis en la tarde y cena de aniversario 💛',
    schedule: [
      {
        time: 'Mañana', text: 'Compras en Costco (10th St)', places: ['costco'],
        transport: { mode: 'taxi', label: '🚕 Taxi / Uber (7 min) · solo Costco en la mañana por la lluvia' },
      },
      {
        time: 'Tarde', text: 'Paseo por Market St, Target (Metreon) y luces de Union Square', places: ['target', 'unionsq'],
        transport: { mode: 'walk', label: '🚶 Paseo plano por Market St y Union Square antes de cenar' },
        note: 'Recorrido corto antes de ir caminando a John’s Grill.',
      },
      {
        time: '8:00pm', text: "Cena de aniversario de Julio y Ana Maria en John's Grill 🎉", places: ['johns'],
        stamp: 'aniversario',
      },
    ],
    ojo: 'Paraguas y abrigo por la lluvia; todo queda cerquita alrededor de Union Square antes de cenar.',
    route: ['home', 'costco', 'target', 'unionsq', 'johns', 'home'],
  },
  {
    date: '2026-12-29', label: 'Mar 29 Dic', short: '29 Dic', weekday: 'Mar', emoji: '🎲',
    title: 'Día de juegos en casa',
    category: 'casa', vehicle: 'walk',
    quienes: 'Los seis 💛',
    schedule: [
      {
        time: 'Todo el día', text: 'Día tranquilo de juegos de mesa y descanso en el depa (por lluvia)', places: ['home'],
        stamp: 'juegos',
      },
      { time: '7:00pm', text: 'Cheese & wine en el depa (los seis juntos) 🧀🍷', places: ['home'] },
    ],
    ojo: 'Día de descanso en casa sin salir — cero apuros, nada es obligatorio.',
    route: ['home'],
  },
  {
    date: '2026-12-30', label: 'Mié 30 Dic', short: '30 Dic', weekday: 'Mié', emoji: '🏘️',
    title: 'Painted Ladies, Panhandle y Union Square',
    category: 'ciudad', vehicle: 'car',
    quienes: 'Los seis 💛',
    schedule: [
      {
        time: 'Tarde', text: 'Painted Ladies y mirador de Alamo Square', places: ['painted'],
        transport: { mode: 'taxi', label: '🚕 Taxi / Uber desde 150 Van Ness (~7–10 min) · ahorra cuesta hacia Alamo Square' },
        stamp: 'painted',
      },
      {
        time: 'Luego', text: 'Caminata tranquila por The Panhandle', places: ['panhandle'],
        transport: { mode: 'flex', label: '🚶 Bajada suave (~1 km) o taxi corto (4 min) · paseo plano bajo los árboles' },
      },
      {
        time: '3:00–4:00pm', text: 'Almuerzo tardío y paseo por Union Square', places: ['unionsq'],
        transport: { mode: 'taxi', label: '🚕 Taxi / Uber (~12–15 min desde el Panhandle hasta Union Square)' },
      },
      { time: 'Noche', text: 'Piqueos y juegos en zonas comunes del edificio', places: ['home'] },
    ],
    ojo: 'Abrigo y capas para cuando baje el sol (~5:00pm); si hace viento en Alamo Square, bajamos directo en carro/taxi.',
    route: ['home', 'painted', 'panhandle', 'unionsq', 'home'],
  },
  {
    date: '2026-12-31', label: 'Jue 31 Dic', short: '31 Dic', weekday: 'Jue', emoji: '🌉',
    title: 'Golden Gate y ¡Año Nuevo!',
    category: 'ciudad', badge: 'Anita y Gonza se unen', vehicle: 'car',
    quienes: 'Los seis 💛',
    schedule: [
      { time: '1:00pm', text: 'Almuerzo en A Mano (cerca de casa)', places: ['amano'] },
      {
        time: '3:00pm', text: 'Palace of Fine Arts, Crissy Field, Golden Gate Bridge y miradores 🌉🌅',
        places: ['palace', 'presidio', 'ggbridge'], stamp: 'goldengate',
        transport: { mode: 'taxi', label: '🚗 En carro / taxi hasta Palace of Fine Arts, Crissy Field y Golden Gate Welcome Center (100 m planos)' },
        note: 'Bonita forma de cerrar el año viendo el último atardecer de 2026 (~4:59pm) frente al puente.',
      },
      { time: 'Noche', text: 'Celebramos Año Nuevo juntos en el depa 🎆🥂', places: ['home'], stamp: 'anionuevo' },
    ],
    ojo: 'Abrigo y capas para el viento en Crissy Field y el puente al atardecer (~4:59pm), y abrigo fuerte si salimos a ver los fuegos.',
    route: ['home', 'amano', 'palace', 'presidio', 'ggbridge', 'home'],
  },
  {
    date: '2027-01-01', label: 'Vie 1 Ene', short: '1 Ene', weekday: 'Vie', emoji: '🍳',
    title: 'Brunch, Berkeley y Oakland',
    category: 'carro', vehicle: 'car',
    quienes: 'Los seis 💛',
    schedule: [
      { time: '11:00am', text: 'Salimos con calma', places: ['home'] },
      { time: '11:30am', text: 'Brunch en Boathouse Marina', places: ['boathouse'], note: 'Anita ya reservó mesa' },
      { time: 'Luego', text: 'Campus de UC Berkeley y Downtown', places: ['campanile'], note: 'Opcional: Imm Thai' },
      { time: 'Tarde', text: 'Oakland, Lake Merritt e Iglesia Oakland', places: ['lakemerritt', 'christlight'] },
    ],
    ojo: 'Día tranquilo, sin madrugar, traer abrigo.',
    route: ['home', 'bb_w', 'bb_e', 'boathouse', 'campanile', 'lakemerritt', 'christlight', 'bb_e', 'bb_w', 'home'],
  },
  {
    date: '2027-01-02', label: 'Sáb 2 Ene', short: '2 Ene', weekday: 'Sáb', emoji: '🌲',
    title: 'Muir Woods y Sausalito',
    category: 'carro', vehicle: 'car',
    quienes: 'Los seis 💛 · Julio maneja',
    schedule: [
      { time: '8:00am', text: 'Salimos en carro (Julio maneja)', places: ['home'] },
      { time: '9:00am', text: 'Muir Woods entre árboles gigantes', places: ['muirwoods'], stamp: 'muirwoods' },
      { time: 'Tarde', text: 'Almuerzo tarde en Sausalito frente a la bahía', places: ['sausalito'] },
      { time: 'De regreso', text: 'Pasar por Lombard Street', places: ['lombard'] },
    ],
    ojo: 'Zapatos cómodos y abrigo (frío en el bosque); carro reservado sábado y domingo hasta 7pm.',
    route: ['home', 'gg_s', 'gg_n', 'muirwoods', 'sausalito', 'gg_n', 'gg_s', 'lombard', 'home'],
  },
  {
    date: '2027-01-03', label: 'Dom 3 Ene', short: '3 Ene', weekday: 'Dom', emoji: '🏰',
    title: 'Castello di Amorosa, en Napa',
    category: 'carro', vehicle: 'car',
    quienes: 'Los seis 💛 · Julio maneja',
    schedule: [
      { time: 'Mañana', text: 'Salida en carro hacia Napa (Julio maneja)', places: ['home'] },
      { time: '12:00pm', text: 'Tour por viñedos y castillo en Castello di Amorosa', places: ['castello'], stamp: 'castello' },
      { time: 'Tarde', text: 'Almuerzo en Sonoma', places: ['sonoma'] },
      { time: 'De regreso', text: 'Napa Premium Outlets', places: ['napaoutlets'] },
    ],
    ojo: 'Desayunar bien porque el almuerzo es tarde.',
    route: ['home', 'gg_s', 'gg_n', 'marin', 'castello', 'sonoma', 'napaoutlets', 'hwy37', 'marin', 'gg_n', 'gg_s', 'home'],
  },
  {
    date: '2027-01-04', label: 'Lun 4 Ene', short: '4 Ene', weekday: 'Lun', emoji: '⛩️',
    title: 'Jardín japonés y museo',
    category: 'ciudad', vehicle: 'cablecar',
    quienes: 'Los papás · Gonza y Anita se suman en la noche',
    schedule: [
      { time: 'Mañana', text: 'Japanese Tea Garden y Music Concourse', places: ['teagarden', 'concourse'] },
      {
        time: 'Luego', text: 'California Academy of Sciences', places: ['calacademy'],
        note: 'Tickets ya comprados para Pilar, Rolando, Julio y Ana Maria — entrada directa', stamp: 'acuario',
      },
      { time: 'Noche', text: 'Piqueos tranquilos en el depa', places: ['home'] },
    ],
    ojo: 'Traer abrigo, corre viento en el parque.',
    route: ['home', 'teagarden', 'concourse', 'calacademy', 'home'],
  },
  {
    date: '2027-01-05', label: 'Mar 5 Ene', short: '5 Ene', weekday: 'Mar', emoji: '🚋',
    title: 'Cable car y la catedral',
    category: 'ciudad', vehicle: 'cablecar',
    quienes: 'Los papás · Gonza y Anita se suman en la noche',
    schedule: [
      { time: 'Día', text: 'Cable Car línea Powell-Hyde', places: ['cablecar'], stamp: 'cablecar' },
      { time: 'Día', text: 'Grace Cathedral y World Tree of Hope', places: ['grace'] },
      { time: 'Día', text: 'Lombard Street', places: ['lombard'] },
      { time: 'Noche', text: 'Crocker Amazon (Gonza juega fútbol ⚽)', places: ['crocker'] },
    ],
    ojo: 'Viento en el cable car: abrigo y chalina.',
    route: ['home', 'cablecar', 'grace', 'lombard', 'home', 'crocker', 'home'],
  },
  {
    date: '2027-01-06', label: 'Mié 6 Ene', short: '6 Ene', weekday: 'Mié', emoji: '🛍️',
    title: 'Día de compras',
    category: 'carro', vehicle: 'car',
    quienes: 'Los papás · Gonza y Anita se suman en la noche',
    schedule: [
      {
        time: 'Día', text: "Shopping con calma: Macy's, Ross, Target, Costco e Ikea",
        places: ['macys', 'ross', 'target', 'costco', 'ikea'],
      },
      { time: 'Noche', text: 'Noche libre en casa', places: ['home'] },
    ],
    ojo: 'Traer lista de encargos y dejar espacio en la maleta.',
    route: ['home', 'macys', 'ross', 'target', 'costco', 'bb_w', 'bb_e', 'ikea', 'bb_e', 'bb_w', 'home'],
  },
  {
    date: '2027-01-07', label: 'Jue 7 Ene', short: '7 Ene', weekday: 'Jue', emoji: '🥠',
    title: 'Chinatown, North Beach y noche de cine',
    category: 'ciudad', vehicle: 'cablecar',
    quienes: 'Los papás de día (Gonza y Anita trabajan) · los seis en la noche de cine',
    schedule: [
      {
        time: 'Mañana', text: 'Dragon Gate y Grant Ave (mercados y tienditas)', places: ['dragongate'],
        transport: { mode: 'taxi', label: '🚕 Taxi / Uber desde 150 Van Ness (~10 min) · ahorra subida desde Van Ness' },
      },
      { time: 'Mediodía', text: 'Golden Gate Fortune Cookie Factory en Ross Alley', places: ['fortune'], stamp: 'galletas' },
      {
        time: 'Tarde', text: 'North Beach y Washington Square', places: ['washsq'],
        transport: { mode: 'flex', label: '🚕 Taxi corto (5 min) si prefieren evitar caminata tras Chinatown' },
      },
      {
        time: '7:00pm', text: 'Cine en el edificio: vemos el video del matrimonio todos juntos 🎬💍', places: ['home'],
        stamp: 'matri',
      },
    ],
    ojo: 'Llevar efectivo para las galletas de la fortuna. Por confirmar si se mantiene este día o se hace antes del Cable Car (Mar 5 Ene).',
    route: ['home', 'dragongate', 'fortune', 'washsq', 'home'],
  },
  {
    date: '2027-01-08', label: 'Vie 8 Ene', short: '8 Ene', weekday: 'Vie', emoji: '🎁',
    title: 'Google y una sorpresa',
    category: 'carro', vehicle: 'car',
    quienes: 'Los seis 💛 · Gonza de anfitrión en Google',
    schedule: [
      { time: 'Día', text: 'Google en Mountain View (donde trabaja Gonza)', places: ['googleplex'], stamp: 'googleplex' },
      { time: 'Día', text: 'Computer History Museum', places: ['chm'] },
      { time: 'Día', text: 'Otras empresas de la zona y Stanford', places: ['hoover'] },
      { time: '6:00pm', text: 'Sorpresa 🎁', places: ['sorpresa'], surprise: true },
    ],
    ojo: 'Es el día que salimos más temprano; dormir temprano la noche anterior y traer abrigo.',
    route: ['home', 'sf_south', 'pen_mid', 'googleplex', 'chm', 'hoover', 'pen_mid', 'sf_south', 'sorpresa', 'home'],
  },
  {
    date: '2027-01-09', label: 'Sáb 9 Ene', short: '9 Ene', weekday: 'Sáb', emoji: '🏖️',
    title: 'Baker Beach y despedida',
    category: 'ciudad', vehicle: 'car',
    quienes: 'Los seis 💛',
    schedule: [
      { time: 'Día', text: 'Baker Beach (la mejor vista del Golden Gate)', places: ['bakerbeach'], stamp: 'bakerbeach' },
      { time: 'Luego', text: 'Picnic o café en el Presidio frente al mar', places: ['presidio'] },
      { time: 'Tarde', text: 'Armar maletas de Pilar y Rolando 🧳', places: ['home'] },
      { time: 'Noche', text: 'Piqueos de despedida en casa', places: ['home'] },
    ],
    ojo: 'Viento fuerte en la playa, abrigo y capas.',
    route: ['home', 'bakerbeach', 'presidio', 'home'],
  },
  {
    date: '2027-01-10', label: 'Dom 10 Ene', short: '10 Ene', weekday: 'Dom', emoji: '💛',
    title: 'Hasta pronto',
    category: 'casa', vehicle: 'cablecar',
    quienes: 'Los seis en la mañana · en la tarde Julio y Ana Maria',
    schedule: [
      { time: 'Mañana', text: 'Misa en SF', places: ['stmary'] },
      { time: 'Mediodía', text: 'Almuerzo tranquilo en casa', places: ['home'] },
      { time: '2:00pm', text: 'Se van Pilar y Rolando ✈️', places: ['home'] },
      { time: 'Tarde', text: 'Cable Car y maletas de Julio y Ana Maria', places: ['cablecar'] },
    ],
    route: ['home', 'stmary', 'home', 'cablecar', 'home'],
    finalMessage: FINAL_MESSAGE,
  },
];

/* ----------------------------------------------------------------------------
 *  ⚡ Planes Extra / Combos — optional bonus routes (currently empty).
 * --------------------------------------------------------------------------*/
export const EXTRA_DAYS: TripDay[] = [];

/** Ordered list shown in the Map day strip (inserts each bonus combo right after its anchor date). */
export const MAP_DAYS: TripDay[] = DAYS.flatMap((d) => [d, ...EXTRA_DAYS.filter((e) => e.afterDate === d.date)]);

export const ALL_DAYS: TripDay[] = [...DAYS, ...EXTRA_DAYS];

export const DAY_BY_DATE: Record<string, TripDay> = Object.fromEntries(ALL_DAYS.map((d) => [d.date, d]));

/* ----------------------------------------------------------------------------
 *  🛂 Pasaporte SF — 15 stamps in chronological order, each linked to one schedule item.
 * --------------------------------------------------------------------------*/
export interface Stamp {
  id: StampId;
  name: string;
  date: string;
  color: string;
  shape: 'round' | 'scallop' | 'rect' | 'hex';
}

export const STAMPS: Stamp[] = [
  { id: 'cascanueces', name: 'Cascanueces', date: '2026-12-26', color: '#B85332', shape: 'scallop' },
  { id: 'embarcadero', name: "Ferry & Fisherman's Wharf", date: '2026-12-27', color: '#1E6B7B', shape: 'rect' },
  { id: 'aniversario', name: "Aniversario John's Grill", date: '2026-12-28', color: '#8E3B5A', shape: 'round' },
  { id: 'juegos', name: 'Juegos en Casa', date: '2026-12-29', color: '#8A6539', shape: 'round' },
  { id: 'painted', name: 'Painted Ladies', date: '2026-12-30', color: '#C96D5A', shape: 'rect' },
  { id: 'goldengate', name: 'Golden Gate', date: '2026-12-31', color: '#C2412D', shape: 'rect' },
  { id: 'anionuevo', name: 'Año Nuevo', date: '2026-12-31', color: '#2F4B8C', shape: 'scallop' },
  { id: 'muirwoods', name: 'Muir Woods', date: '2027-01-02', color: '#144237', shape: 'round' },
  { id: 'castello', name: 'Castello di Amorosa', date: '2027-01-03', color: '#6B4A2B', shape: 'rect' },
  { id: 'acuario', name: 'Acuario', date: '2027-01-04', color: '#1F7A8C', shape: 'hex' },
  { id: 'cablecar', name: 'Cable Car', date: '2027-01-05', color: '#A8322D', shape: 'scallop' },
  { id: 'galletas', name: 'Galletas de la Fortuna', date: '2027-01-07', color: '#C9862B', shape: 'hex' },
  { id: 'matri', name: 'Video del Matri', date: '2027-01-07', color: '#7A5BA6', shape: 'round' },
  { id: 'googleplex', name: 'Googleplex', date: '2027-01-08', color: '#3A6FD8', shape: 'rect' },
  { id: 'bakerbeach', name: 'Baker Beach', date: '2027-01-09', color: '#D9A441', shape: 'hex' },
];

/** Returns the visited-key (date#index) of the schedule item linked to a stamp. */
export function stampItemKey(stampId: StampId): string {
  for (const d of DAYS) {
    const idx = d.schedule.findIndex((s) => s.stamp === stampId);
    if (idx >= 0) return itemKey(d.date, idx);
  }
  throw new Error(`Stamp ${stampId} is not linked to any schedule item`);
}

export function itemKey(date: string, index: number): string {
  return `${date}#${index}`;
}

/** Days (in order) in which a landmark appears in the schedule. */
export function daysForLandmark(id: string): TripDay[] {
  return MAP_DAYS.filter((d) => d.schedule.some((s) => s.places?.includes(id)) || (id !== 'home' && d.route.includes(id)));
}

/* ----------------------------------------------------------------------------
 *  🧳 Antes de Viajar — packing checklist
 * --------------------------------------------------------------------------*/
export const CHECKLIST: { group: string; items: { id: string; text: string }[] }[] = [
  {
    group: '📄 Documentos',
    items: [
      { id: 'pasaporte', text: 'Pasaporte y visa vigentes' },
      { id: 'pasajes', text: 'Pasajes (impresos o en el celular)' },
      { id: 'seguro', text: 'Seguro de viaje' },
      { id: 'efectivo', text: 'Un poco de efectivo en dólares (galletas de la fortuna, propinas)' },
      { id: 'banco', text: 'Avisar al banco que usarán la tarjeta en EE.UU.' },
    ],
  },
  {
    group: '🧥 Ropa para el frío',
    items: [
      { id: 'casaca', text: 'Casaca abrigadora (aquí corre viento)' },
      { id: 'chalina', text: 'Chalina, gorro y guantes' },
      { id: 'capas', text: 'Capas: chompas y polos manga larga' },
      { id: 'zapatos', text: 'Zapatos cómodos para caminar bastante' },
      { id: 'elegante', text: "Ropa bonita para el Cascanueces y la cena en John's Grill" },
      { id: 'paraguas', text: 'Paraguas plegable' },
    ],
  },
  {
    group: '💊 Salud',
    items: [
      { id: 'medicinas', text: 'Medicinas de siempre (con receta)' },
      { id: 'lentes', text: 'Lentes y lentes de repuesto' },
      { id: 'bloqueador', text: 'Bloqueador (sí, aunque haga frío)' },
    ],
  },
  {
    group: '🔌 Cositas',
    items: [
      { id: 'cargadores', text: 'Cargadores del celular' },
      { id: 'adaptador', text: 'Adaptador de enchufe (aquí son de dos patitas planas, 110V)' },
      { id: 'audifonos', text: 'Audífonos y almohadita para el vuelo' },
    ],
  },
  {
    group: '🧳 Maleta',
    items: [
      { id: 'espacio', text: 'Dejar espacio en la maleta para compras' },
      { id: 'encargos', text: 'Lista de encargos' },
      { id: 'mochila', text: 'Una mochila pequeña para los paseos' },
    ],
  },
];

/* ----------------------------------------------------------------------------
 *  ☔ Plan B Lluvia / Descanso — cozy Hayes Valley & Civic Center
 * --------------------------------------------------------------------------*/
export const PLAN_B: { id: string; emoji: string; name: string; text: string; lat?: number; lng?: number }[] = [
  { id: 'depa', emoji: '😴', name: 'Quedarnos en el depa', text: 'Juegos de mesa, una peli, siesta y piqueos. ¡También vale!' },
  { id: 'bluebottle', emoji: '☕', name: 'Blue Bottle Coffee (Linden St)', text: 'Un cafecito a dos cuadras del depa.', lat: 37.7763, lng: -122.4236 },
  { id: 'arsicault', emoji: '🥐', name: 'Arsicault Bakery (Civic Center)', text: 'Los croissants más ricos de la ciudad.', lat: 37.781, lng: -122.4136 },
  { id: 'smitten', emoji: '🍦', name: 'Smitten Ice Cream', text: 'Helado hecho al momento, aunque haga frío.', lat: 37.7764, lng: -122.4242 },
  { id: 'asianart', emoji: '🏯', name: 'Asian Art Museum', text: 'Frente a City Hall, bajo techo y precioso.', lat: 37.7802, lng: -122.4161 },
  { id: 'library', emoji: '📚', name: 'Biblioteca Central de SF', text: 'Calientita, linda y gratis.', lat: 37.779, lng: -122.4158 },
  { id: 'sfjazz', emoji: '🎷', name: 'SFJAZZ Center', text: 'Para ver si hay algún concierto esa noche.', lat: 37.7764, lng: -122.4216 },
  { id: 'patricias', emoji: '🌳', name: "Patricia's Green", text: 'Si sale el sol, un ratito en el parque del barrio.', lat: 37.7764, lng: -122.4243 },
];
