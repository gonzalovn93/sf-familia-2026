# 🎄 Bienvenidos a San Francisco · Familia Vasquez de la Puente

**Abrir la guía (GitHub Pages):** [https://gonzalovn93.github.io/sf-familia-2026/](https://gonzalovn93.github.io/sf-familia-2026/)

App web progresiva (**PWA offline-first**) diseñada para acompañar el viaje familiar de Navidad y Año Nuevo 2026/27 en San Francisco — hecha para **Pilar & Rolando** y **Julio & Ana Maria** con cariño de Gonza y Anita.  
Base del viaje: **150 Van Ness Ave** (Hayes Valley / Civic Center).

> ✨ **Regla de oro:** Nada es obligatorio: si un día quieren descansar, descansamos.

![Mapa interactivo ilustrado en SVG de San Francisco](./docs/showcase/mapa-interactivo.png)

## Capturas de pantalla

<table>
  <tr>
    <td width="50%">
      <img src="./docs/showcase/calendario-viaje.png" alt="Calendario de 16 días en San Francisco" />
      <br /><sub><b>Calendario de 16 días</b> — Banner diario, filtros (Ciudad / En carro / En casa), maletas y Plan B</sub>
    </td>
    <td width="50%">
      <img src="./docs/showcase/pasaporte-sf.png" alt="Pasaporte SF con sellos ilustrados y confeti" />
      <br /><sub><b>Pasaporte SF</b> — 12 sellos ilustrados con confeti sincronizados en vivo entre los 6 celulares</sub>
    </td>
  </tr>
</table>

---

## Qué incluye la app

| Vista / Módulo | Qué hace |
| :--- | :--- |
| 🗺️ **Mapa Interactivo** | Mapa ilustrado de la Bahía en **SVG hecho a mano** con zoom táctil (*pinch-to-zoom*), arrastre, rueda del mouse y navegación por teclado. Incluye tira de 16 días (26 Dic → 10 Ene + *Todos*), botón **▶ Recorrer el viaje**, rutas punteadas animadas desde 150 Van Ness, pines numerados interactivos y el avatar de Gonza y Anita viajando en cable car o carro. Tocar cualquier parada abre el detalle completo con enlace directo a Google Maps. |
| 📅 **Calendario & Bienvenida por Pareja** | Banner dinámico de cuenta regresiva / *"Hoy"* **personalizado por pareja** (mensaje de llegada el 25 Dic y nota suave para descansar el Día 1 post-vuelo para Pilar & Rolando, y cuenta regresiva al domingo 27 para Julio & Ana Maria), vista de 16 días con filtros (*Ciudad · En carro · En casa*), salto directo *"Ver en el mapa 🗺️"*, **🧳 Antes de Viajar** (checklists de maleta independientes por pareja sincronizados en vivo), tarjeta de sorpresa del 8 Ene y **☔ Plan B**. |
| 🛂 **Pasaporte SF** | **12 sellos ilustrados** que celebran con confeti al marcarse, **sincronizados en tiempo real entre los 6 celulares** (con soporte offline completo si falla la señal) y resumen listo para compartir avances por WhatsApp. |
| 📲 **Compartir, QR & PWA Offline** | Drawer para compartir la guía general o un link preseleccionado por pareja (`?pareja=pilar` / `?pareja=julio`) vía WhatsApp, compartir el plan de un día específico, mostrar un **código QR escaneable en pantalla**, tarjeta social (`og:image`) e instalar la app en iOS/Android con **Service Worker (`sw.js`)** y manifiesto PWA. |

### Extras pensados para la familia

- **Accesibilidad visual (`A / A+`):** Botón persistente para agrandar la tipografía en toda la interfaz, *skip link* al contenido principal y controles amigables en pantallas táctiles.
- **Avatar personalizable:** Permite cambiar la foto de la pareja localmente en el dispositivo (con ilustración de respaldo automática).
- **Simulación de fechas:** Abre `?hoy=2027-01-02` (o cualquier fecha del viaje) para probar banners, estado del día y recorridos en cualquier momento.
- **Privacidad básica:** Etiqueta `noindex` para evitar indexación en buscadores y salas configurables vía `?sala=` (o modo local sin nube con `?nosync=1`).

---

## Arquitectura de sincronización en vivo (Offline-First)

La coordinación entre los 6 teléfonos funciona en `src/lib/familySync.tsx` sobre **Supabase (PostgREST + Realtime WebSocket)**:

- **Estado compartido (`visited`):** Sellos del Pasaporte SF y paradas completadas visibles al instante para toda la familia.
- **Checklists separados por pareja (`checklist:pilar-rolando` y `checklist:julio-anamaria`):** Cada pareja gestiona su maleta de forma independiente.
- **Optimistic UI + cola offline:** Cada toque se refleja al instante en `localStorage` y, si no hay señal (por ejemplo, en Muir Woods o en un ferry), se encola en `sfv-sync-queue` y se reconcilia automáticamente al recuperar conexión.
- **Esquema SQL incluido:** `supabase/migration.sql` define la tabla `sf_familia_marks` y sus políticas para desplegar una sala propia en minutos.

---

## Stack técnico y estructura

- **Frontend:** React 18, TypeScript 5.6, Vite 5, tipografías locales (`@fontsource/fredoka`, `nunito`, `caveat`), SVG procedural y PWA (`manifest.webmanifest` + `public/sw.js`).
- **Sync en la nube:** Supabase PostgREST + Realtime (sin SDK pesado; cliente ligero `fetch` + `WebSocket`).
- **Pruebas:** Vitest (integridad del itinerario, sincronización y cola offline) + Playwright E2E multi-viewport (`390px` móvil, `820px` tablet y `1440px` Surface/desktop).
- **Despliegue:** GitHub Actions (`.github/workflows/deploy.yml`) publica automáticamente en GitHub Pages en cada push a `main` (`base: './'`).

```text
index.html · styles.css
public/
  manifest.webmanifest · sw.js
  assets/gonza-anita.jpg · og-share.jpg · icon-192.png · icon-512.png · apple-touch-icon.png
supabase/
  migration.sql                 ← tabla sf_familia_marks para sincronización en vivo
src/
  App.tsx · main.tsx
  config/cloudConfig.ts         ← configuración de Supabase y sala por defecto
  data/itinerary.ts             ← itinerario de 16 días, coordenadas Maps y posiciones en el mapa SVG
  components/
    CartoonMapView.tsx          ← mapa interactivo + tour animado
    map/MapArt.tsx · MapPins.tsx · RouteLayer.tsx · Vehicles.tsx · DayStrip.tsx
    CalendarView.tsx            ← banners por pareja, filtros y tarjetas diarias
    DayDetailDrawer.tsx · ChecklistDrawer.tsx · ShareDrawer.tsx · PassportView.tsx
    Header.tsx · CoupleAvatar.tsx · StampArt.tsx · SurpriseCard.tsx · Sheet.tsx · Confetti.tsx
  hooks/usePanZoom.ts · useLocalStorage.ts
  lib/familySync.tsx · share.ts · qr.ts · dates.ts · maps.ts · geometry.ts · photo.tsx · confetti.ts
e2e/smoke.spec.ts               ← pruebas E2E responsivas con Playwright
```

---

## Desarrollo local y pruebas

```powershell
npm install
npm run dev        # abre http://localhost:5173 (y la URL Network para probar desde el celular)
npm test           # pruebas unitarias de itinerario y sync offline (Vitest)
npm run build      # verificación TypeScript + build de producción en dist/
npm run e2e        # pruebas Playwright E2E (390px, 820px y 1440px)
```

### Editar el viaje

Todo el contenido del viaje vive en **`src/data/itinerary.ts`**: días, horarios, notas *"Ojo"*, quiénes asisten, coordenadas reales de Google Maps y coordenadas sobre el mapa ilustrado. Para la 🎁 sorpresa del 8 Ene, basta completar `SURPRISE_VENUE` (nombre, dirección, `lat`, `lng`) para activar el botón de Google Maps.
