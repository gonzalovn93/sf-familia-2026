/* ============================================================================
 *  Historia y datos curiosos de San Francisco y la Bahía ("¿Sabías que…?")
 *  100% offline — textos breves, cálidos y conversacionales para leer en familia.
 * ==========================================================================*/

import { LANDMARK_BY_ID, type TripDay } from './itinerary';

export interface LandmarkFactItem {
  landmarkId: string;
  emoji: string;
  name: string;
  shortName: string;
  fact: string;
}

export const LANDMARK_FACTS: Record<string, string> = {
  // --- Home & Civic Center / Hayes Valley -----------------------------------
  home:
    'Esta esquina de Van Ness fue a inicios del siglo XX el famoso "Auto Row" de palacios de autos clásicos, y durante el gran terremoto de 1906 esta avenida ancha sirvió de cortafuegos para salvar toda la mitad oeste de San Francisco.',
  cityhall:
    'Inaugurado en 1915 tras el terremoto de 1906, su cúpula dorada estilo Beaux-Arts mide 93.7 metros: ¡es 42 centímetros más alta que el Capitolio de Washington D.C.! Aquí se casaron Marilyn Monroe y Joe DiMaggio en 1954.',
  opera:
    '¡Doble joya histórica! Aquí el San Francisco Ballet estrenó el primer Cascanueces completo de todo EE.UU. en la Navidad de 1944, y meses después (1945) 50 países firmaron en este complejo la Carta fundacional de la ONU.',
  hayes:
    'Hasta el sismo de 1989 una autopista elevada de dos pisos partía este barrio en dos; los vecinos votaron por demolerla en vez de reconstruirla y crearon el bulevar arbolado de Octavia y el parque Patricia’s Green.',
  amano:
    'Su nombre significa "a mano" en italiano: amasan y estiran toda la pasta fresca a la vista cada mañana, y se volvió uno de los rincones favoritos de Hayes Valley antes de ir a la ópera o al ballet.',
  stmary:
    'Terminada en 1971 con diseño del ingeniero italiano Pier Luigi Nervi, su espectacular techo blanco de 58 metros está formado por cuatro paraboloides hiperbólicos que dibujan una gran cruz visible desde toda la ciudad.',
  painted:
    'Llamadas "Postcard Row", estas siete casas victorianas se construyeron entre 1892 y 1896, se salvaron del incendio de 1906 gracias al cortafuegos de Van Ness y se hicieron mundialmente famosas con la serie Tres por Tres (Full House).',
  panhandle:
    'Diseñado en 1870 como el "mango verde" para llegar en carruaje al Golden Gate Park; en los años 60 los vecinos lograron frenar una autopista que iba a talar sus eucaliptos y secuoyas centenarias.',

  // --- Golden Gate Park -----------------------------------------------------
  teagarden:
    'Creado para la Feria de Invierno de 1894, es el jardín japonés público más antiguo de Estados Unidos — y aquí el paisajista japonés Makoto Hagiwara sirvió las primeras galletas de la fortuna documentadas de América.',
  concourse:
    'Excavada en las dunas en 1894 como plaza hundida estilo europeo, está rodeada de plátanos podados a mano cada invierno y presidida por la concha acústica Spreckels Temple of Music, inaugurada en 1900.',
  calacademy:
    'Fundada en 1853 (apenas cuatro años después de la Fiebre del Oro), su edificio actual de Renzo Piano tiene un "techo vivo" de una hectárea con 1.7 millones de plantas nativas que regulan la temperatura sin aire acondicionado.',

  // --- Downtown / Union Square / Chinatown ----------------------------------
  unionsq:
    'Se llama "Union Square" porque en 1861 miles de ciudadanos se reunieron aquí a apoyar al bando de la Unión al estallar la Guerra Civil; en 1942 construyó debajo el primer estacionamiento subterráneo del mundo.',
  johns:
    'Abierto en 1908 (el primer restaurante del centro en levantarse tras el terremoto de 1906), se volvió leyenda en la novela El Halcón Maltés (1930): el detective Sam Spade cena chuletas justo en sus salones de madera.',
  cablecar:
    'Inventado en 1873 por Andrew Hallidie tras ver resbalar a un carruaje de caballos en una cuesta mojada; hoy es el último sistema de tranvías de cable operado manualmente en el mundo y Monumento Histórico Nacional móvil.',
  macys:
    'Ocupa edificios históricos de inicios de 1900 frente a Union Square; desde 1987 sus vitrinas navideñas con perritos y gatitos en adopción de la SF SPCA han ayudado a encontrar hogar a más de 10,000 mascotas.',
  ross:
    'Funciona dentro del histórico Pacific Building (1908), que al inaugurarse tras el gran terremoto fue el edificio de oficinas de concreto reforzado más grande del planeta, diseñado especialmente para resistir sismos.',
  target:
    'El complejo Metreon se levanta sobre Yerba Buena —el nombre original que tuvo San Francisco hasta 1847 por la hierba aromática silvestre que crecía en estas colinas— hoy convertido en distrito cultural sobre el centro Moscone.',
  dragongate:
    'Marca la entrada al Barrio Chino más antiguo de Norteamérica (nacido en 1848). Además, Grant Avenue —llamada originalmente Calle de la Fundación— es la calle trazada más antigua de todo San Francisco.',
  fortune:
    'Escondida en el callejón Ross Alley desde 1962, aquí todavía doblan a mano hasta 10,000 galletas calientes al día en planchas giratorias de hierro: ¡tienen apenas 4 segundos antes de que la masa se endurezca!',
  grace:
    'Sus grandes puertas doradas ("Puertas del Paraíso") son moldes directos de las puertas renacentistas de Ghiberti en Florencia, y su Árbol de la Esperanza reúne cada diciembre más de 17,000 grullas de origami con deseos del mundo.',

  // --- North Beach / Waterfront ---------------------------------------------
  washsq:
    'Corazón de Little Italy y de los escritores Beat en los años 50; dato curioso: a pesar de llamarse Washington Square, la estatua del centro no es George Washington sino Benjamin Franklin (con una cápsula del tiempo de 1879 debajo).',
  lombard:
    'Diseñada en 1922 porque la pendiente natural de Russian Hill (27%) era demasiado peligrosa para los primeros autos; sus ocho curvas cerradas de ladrillo rojo rodeadas de hortensias bajan la inclinación a 16%.',
  ghirardelli:
    '¡Conexión peruana real! Domingo Ghirardelli nació en Italia, vivió en Lima en los años 1840 donde abrió una confitería junto a la tienda de un vecino apellidado Lick, y en 1849 zarpó desde el Perú a San Francisco a fundar su chocolatería.',
  pier39:
    'Los lobos marinos llegaron solos justo después del terremoto de octubre de 1989 y tomaron el muelle K; los biólogos recomendaron dejarlos quedarse y llegaron a juntarse más de 1,000 frente a la bahía.',
  ferry:
    'Inaugurado en 1898 con su torre del reloj inspirada en la Giralda de Sevilla; antes de que existieran los puentes en 1936, pasaban por aquí 50,000 viajeros diarios en ferry (la segunda terminal más transitada del mundo).',

  // --- Presidio / Golden Gate -----------------------------------------------
  palace:
    'Construido en 1915 con yeso y arpillera como pabellón temporal para celebrar que SF había renacido de las cenizas; a los vecinos les enamoró tanto su rotonda romana frente a la laguna que en los años 60 lo reconstruyeron en concreto.',
  presidio:
    'Fundado por España en 1776 como fuerte en la entrada de la bahía, fue base militar bajo tres banderas (española, mexicana y estadounidense) durante 218 años; Tunnel Tops (2022) enterró la autopista para unir el parque con el mar.',
  ggbridge:
    'Abierto en 1937 contra todo pronóstico en un estrecho de corrientes feroces; su famoso color "International Orange" era solo el anticorrosivo temporal, pero al arquitecto Irving Morrow le encantó cómo resaltaba entre la neblina.',
  bakerbeach:
    'Playa de un kilómetro y medio al pie de los acantilados del Presidio: esconde la Batería Chamberlin de 1904 con un cañón costero retráctil de 43 toneladas y regala la vista más dramática del puente entrando al Pacífico.',

  // --- Errands & Soccer -----------------------------------------------------
  traderjoes:
    'Fundado en California en 1967 por Joe Coulombe pensando en viajeros curiosos que querían quesos, vinos y picoteos del mundo a precios accesibles, atendidos por un equipo con camisas hawaianas de "capitanes de barco".',
  costco:
    'Nació de Price Club (abierto en 1976 dentro de un hangar de aviones en San Diego); su famoso combo de hot dog con bebida a $1.50 mantiene exactamente el mismo precio desde 1985 sin subir ni un centavo.',
  crocker:
    'Nombrado por las antiguas tierras del pionero ferroviario Charles Crocker al sur de la ciudad, hoy es la meca del fútbol amateur de San Francisco, con canchas en lo alto rodeadas de colinas y brisa del Pacífico.',

  // --- North Bay ------------------------------------------------------------
  muirwoods:
    'Salvado en 1908 cuando el congresista William Kent compró el bosque con sus propios ahorros para evitar que lo talaran y lo donó pidiendo nombrarlo por el naturalista John Muir; sus secuoyas costeras superan los 75 m y 800 años.',
  sausalito:
    'Bautizado "Saucelito" en 1775 por los sauces junto a sus manantiales; en la Segunda Guerra Mundial su astillero Marinship fabricó 93 barcos en menos de tres años, y con esos restos artistas bohemios crearon sus famosas casas flotantes.',
  castello:
    'El bodeguero Dario Sattui tardó 14 años (1993–2007) en levantar un auténtico castillo toscano del siglo XIII con 8,000 toneladas de piedra cincelada a mano, ladrillos antiguos traídos de Europa, puente levadizo y 107 salas.',
  sonoma:
    'Trazada en 1835 por el general mexicano Mariano Guadalupe Vallejo, es la plaza histórica más grande de California, cuna de los primeros viñedos del valle y escenario de la breve "República de la Bandera del Oso" de 1846.',
  napaoutlets:
    'Está a la entrada del Valle de Napa, región que revolucionó el mundo del vino en el "Juicio de París" de 1976 cuando sus vinos californianos vencieron por sorpresa a los grandes castillos de Francia en cata a ciegas.',

  // --- East Bay -------------------------------------------------------------
  boathouse:
    'Ubicado sobre el muelle de la Marina de Berkeley (construido en 1937 para los ferries hacia la Exposición Mundial de Treasure Island), mira en línea recta al skyline de SF, Alcatraz y el puente Golden Gate a la vez.',
  campanile:
    'La Sather Tower (1914, inspirada en el Campanile de San Marcos en Venecia) mide 93.6 m —es la tercera torre de reloj y campanas más alta del mundo—, tiene 61 campanas y corona el campus de UC Berkeley (¡alma mater MBA ’26 de Gonza!).',
  ikea:
    'Inaugurado en el año 2000 al pie del Bay Bridge como la primera tienda IKEA de todo el norte de California, sobre antiguos terrenos siderúrgicos que Emeryville transformó en paseo costero.',
  christlight:
    'Consagrada en 2008 frente al lago tras el sismo de 1989, es la primera catedral del mundo construida íntegramente en el siglo XXI: su estructura curva de abeto y cristal filtra la luz natural como dos manos unidas.',
  lakemerritt:
    'En realidad es una laguna de agua salada conectada con la bahía; en 1870 fue declarada el primer refugio oficial de vida silvestre de toda Norteamérica y de noche brilla con su "Collar de Luces" de 1925.',

  // --- Silicon Valley -------------------------------------------------------
  googleplex:
    'Su nombre une "googolplex" (10 elevado a 10^100) con "complex"; en sus jardines conviven las bicicletas de colores (GBikes) y "Stan", la réplica de bronce de un T-Rex real que suele amanecer rodeado de flamencos rosados.',
  chm:
    'Guarda la mayor colección de historia de la computación del mundo: desde una máquina mecánica de Charles Babbage del siglo XIX y máquinas Enigma de la Segunda Guerra Mundial hasta el primer rack de servidores de Google de 1999.',
  hoover:
    'De 87 metros e inspirada en la Catedral Nueva de Salamanca (España), domina el campus de Stanford —fundado en 1885 en una antigua granja de caballos— de cuyas aulas nacieron gran parte de las empresas de Silicon Valley.',
};

export const PLAN_B_FACTS: Record<string, string> = {
  bluebottle:
    'Nació en 2002 aquí mismo en la Bahía (Oakland) cuando un músico clarinetista empezó a tostar granos en lotes pequeñísimos prometiendo vender solo café tostado en las últimas 48 horas; el quiosco de Linden St fue su primer rincón en SF.',
  arsicault:
    'La revista Bon Appétit nombró a esta panadería franco-californiana "la mejor panadería nueva de Estados Unidos": cada croissant lleva tres días de laminado artesanal con mantequilla para lograr su hojaldre crujiente.',
  smitten:
    'Fundada en San Francisco con una máquina patentada que prepara cada bola de helado al instante usando nitrógeno líquido a −196 °C, logrando cristales diminutos y una textura ultra cremosa en 90 segundos.',
  asianart:
    'Ocupa la majestuosa antigua Biblioteca Principal Beaux-Arts de 1917 frente a City Hall y resguarda más de 18,000 obras que abarcan 6,000 años de historia de toda Asia.',
  library:
    'Inaugurada en 1996 con un gran atrio de luz natural de cinco pisos y puente colgante interior; la fachada mira directo al Civic Center y guarda archivos históricos del viejo San Francisco.',
  sfjazz:
    'Abierto en 2013 aquí en Hayes Valley, es el primer edificio independiente de todo Estados Unidos construido desde cero exclusivamente para conciertos y educación de jazz.',
  patricias:
    'Donde hoy ven árboles, bancas y arte público al aire libre pasaban miles de autos sobre concreto elevado hasta el terremoto de 1989; lleva el nombre de Patricia Walkup, la vecina que lideró su recuperación.',
};

/** Lead landmark shown first in the header's "💡 Dato del día" card for each trip date. */
const DAY_FEATURED_LANDMARK: Record<string, string> = {
  '2026-12-26': 'opera',
  '2026-12-27': 'stmary',
  '2026-12-27-power': 'ggbridge',
  '2026-12-28': 'ghirardelli',
  '2026-12-29': 'fortune',
  '2026-12-30': 'ggbridge',
  '2026-12-31': 'painted',
  '2027-01-01': 'campanile',
  '2027-01-02': 'muirwoods',
  '2027-01-03': 'castello',
  '2027-01-04': 'teagarden',
  '2027-01-05': 'cablecar',
  '2027-01-06': 'macys',
  '2027-01-07': 'hayes',
  '2027-01-08': 'googleplex',
  '2027-01-09': 'bakerbeach',
  '2027-01-10': 'cablecar',
};

export function factForLandmark(id: string): LandmarkFactItem | null {
  if (id === 'sorpresa') return null;
  const lm = LANDMARK_BY_ID[id];
  const fact = LANDMARK_FACTS[id];
  if (!lm || !fact) return null;
  return {
    landmarkId: id,
    emoji: lm.emoji,
    name: lm.name,
    shortName: lm.name.split(' · ')[0],
    fact,
  };
}

export function factsForPlaces(placeIds?: string[]): LandmarkFactItem[] {
  if (!placeIds?.length) return [];
  const seen = new Set<string>();
  const out: LandmarkFactItem[] = [];
  for (const id of placeIds) {
    if (seen.has(id)) continue;
    seen.add(id);
    const item = factForLandmark(id);
    if (item) out.push(item);
  }
  return out;
}

/** Ordered, deduplicated SF history facts for all landmarks visited on `day`, with the featured gem first. */
export function factsForDay(day: TripDay): LandmarkFactItem[] {
  const seen = new Set<string>();
  const orderedIds: string[] = [];

  const featured = DAY_FEATURED_LANDMARK[day.date];
  if (featured) {
    seen.add(featured);
    orderedIds.push(featured);
  }

  for (const s of day.schedule) {
    for (const pid of s.places ?? []) {
      if (pid === 'sorpresa' || seen.has(pid)) continue;
      // Keep `home` at the end unless it's Day 1 or explicitly featured, so excursions lead first.
      if (pid === 'home') continue;
      seen.add(pid);
      orderedIds.push(pid);
    }
  }

  const includesHome = day.schedule.some((s) => s.places?.includes('home'));
  if (includesHome && !seen.has('home')) {
    orderedIds.push('home');
  }

  return orderedIds.map(factForLandmark).filter((x): x is LandmarkFactItem => x !== null);
}
