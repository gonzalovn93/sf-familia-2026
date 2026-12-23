# 🎄 Bienvenidos a San Francisco · Familia Vasquez de la Puente

Navidad y Año Nuevo 2026/27 — una app interactiva para Pilar & Rolando y Julio & Ana Maria, con cariño de Gonza y Anita.
Base: **150 Van Ness Ave** (Hayes Valley / Civic Center).

> ✨ **Regla de oro:** Nada es obligatorio: si un día quieren descansar, descansamos.

## Qué tiene

| Vista | Qué hace |
|---|---|
| 🗺️ **Mapa Interactivo** | Mapa ilustrado (SVG hecho a mano) de la Bahía: zoom, arrastre, pellizco, rueda del mouse y teclado. Tira de días abajo (26 Dic → 10 Ene + Todos) y **▶ Recorrer el viaje**. Cada día dibuja la ruta punteada desde 150 Van Ness, pines numerados que rebotan y la foto de Gonza y Anita viajando en cable car / carro. Tocar cualquier lugar abre el detalle del día. |
| 📅 **Calendario** | Cuenta regresiva / "Hoy", calendario de 16 días, filtros (Ciudad · En carro · En casa), tarjetas como el itinerario impreso, "Ver en el mapa 🗺️", 🧳 Antes de Viajar (maletas separadas para *Pilar & Rolando* y *Julio & Ana Maria*, sincronizadas en vivo) y ☔ Plan B. |
| 🛂 **Pasaporte SF** | 12 sellos ilustrados con confeti, **compartidos en vivo entre los 6 celulares** (con respaldo offline si no hay señal) y botón para compartir avances por WhatsApp. |
| 📲 **Compartir & QR** | Botón arriba para enviar la guía por WhatsApp (link general o preseleccionado por pareja), enviar el plan de cada día, código QR escaneable en pantalla, tarjeta de vista previa (`og:image`) y modo **App Offline (PWA)**. |

Extras: botón **A / A+** (letra grande, se guarda), 📷 cambiar la foto de la pareja (se guarda en el dispositivo), dibujo de respaldo si no hay foto, `?hoy=2027-01-02` para simular cualquier día.

## Correr en Windows 11

```powershell
npm install
npm run dev        # abre http://localhost:5173 (y la URL "Network" para el celular en el mismo wifi)
```

## Editar el viaje

Todo está en **`src/data/itinerary.ts`**: días, horarios, "Ojo", quiénes van, coordenadas reales (Google Maps) y la posición en el mapa ilustrado.
Para la 🎁 sorpresa del 8 Ene, completa `SURPRISE_VENUE` (nombre, dirección, `lat`, `lng`) y el botón de Google Maps aparece solo.

## Pruebas

```powershell
npm test           # datos del itinerario (vitest)
npm run build      # type-check + build de producción
npm run e2e        # Playwright con Microsoft Edge: 390px, Surface 1440px y tablet 820px
```

## Publicar (gratis)

**Firebase Hosting**
```powershell
npm run build
npx firebase-tools login
npx firebase-tools init hosting   # usar "dist", NO sobrescribir index.html
npx firebase-tools deploy
```

**GitHub Pages** — `vite.config.ts` usa `base: './'`, así que funciona en cualquier sub-ruta:
```powershell
npm run build
npx gh-pages -d dist
```

## Estructura

```
index.html · styles.css
src/
  App.tsx · main.tsx
  data/itinerary.ts            ← el viaje completo
  components/
    CartoonMapView.tsx         ← mapa + tour
    map/MapArt.tsx · MapPins.tsx · RouteLayer.tsx · Vehicles.tsx · DayStrip.tsx
    CalendarView.tsx · DayDetailDrawer.tsx · ChecklistDrawer.tsx · PassportView.tsx
    Header.tsx · CoupleAvatar.tsx · StampArt.tsx · SurpriseCard.tsx · Sheet.tsx · Confetti.tsx
  hooks/usePanZoom.ts · useLocalStorage.ts
  lib/dates.ts · maps.ts · geometry.ts · photo.tsx · confetti.ts
public/assets/gonza-anita.jpg
```
