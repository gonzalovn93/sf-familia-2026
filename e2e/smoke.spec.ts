import { expect, test, type Page } from '@playwright/test';

const shot = (page: Page, name: string) =>
  page.screenshot({ path: `e2e/screenshots/${test.info().project.name}-${name}.png` });

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(String(e)));
  return errors;
}

test.beforeEach(async ({ page }) => {
  // Fresh storage once per test (but keep it across reloads inside a test).
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('e2e-init')) {
      localStorage.clear();
      sessionStorage.setItem('e2e-init', '1');
    }
  });
});

test('mapa: loads with zero console errors and no layout overflow', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/?hoy=2026-12-22');
  await expect(page.getByRole('heading', { name: /Bienvenidos a San Francisco/ })).toBeVisible();
  await expect(page.getByTestId('intro-postcard')).toContainText('Nada es obligatorio: si un día quieren descansar, descansamos.');
  await expect(page.getByTestId('map-svg')).toBeVisible();
  await page.waitForTimeout(400);
  await shot(page, '00-intro-postcard');

  // Dismiss intro postcard and verify ultra-light settled layout.
  await page.getByRole('button', { name: 'Cerrar postal de bienvenida' }).click();
  await expect(page.getByTestId('intro-postcard')).toHaveCount(0);
  await page.waitForTimeout(500);
  await shot(page, '01-mapa-todos');

  const layout = await page.evaluate(() => {
    const stage = document.querySelector('.map-stage')!.getBoundingClientRect();
    const svg = document.querySelector('.map-svg')!.getBoundingClientRect();
    const strip = document.querySelector('.day-strip')!.getBoundingClientRect();
    const header = document.querySelector('.app-header')!.getBoundingClientRect();
    const card = document.querySelector('.map-card')!.getBoundingClientRect();
    const avatarImg = document.querySelector<HTMLImageElement>('.app-header .couple-avatar img');
    const labels = [...document.querySelectorAll('.map-label')].map((el) => ({
      text: el.textContent?.trim() ?? '',
      r: el.getBoundingClientRect(),
    }));
    const overlaps: string[] = [];
    for (let i = 0; i < labels.length; i++) {
      for (let j = i + 1; j < labels.length; j++) {
        const a = labels[i].r;
        const b = labels[j].r;
        if (a.right > b.left + 1 && a.left < b.right - 1 && a.bottom > b.top + 1 && a.top < b.bottom - 1) {
          overlaps.push(`${labels[i].text} × ${labels[j].text}`);
        }
      }
    }
    return {
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      svgInside: svg.left >= stage.left - 1 && svg.right <= stage.right + 1 && svg.top >= stage.top - 1 && svg.bottom <= stage.bottom + 1,
      stripVisible: strip.bottom <= window.innerHeight + 1,
      cardBelowHeader: card.top >= header.bottom - 1,
      headerH: header.height,
      stageH: stage.height,
      avatarLoaded: !!avatarImg && avatarImg.complete && avatarImg.naturalWidth > 0,
      overlaps,
    };
  });
  expect(layout.overflowX).toBeLessThanOrEqual(0);
  expect(layout.svgInside).toBe(true);
  expect(layout.stripVisible).toBe(true);
  expect(layout.cardBelowHeader).toBe(true);
  expect(layout.headerH).toBeLessThanOrEqual(115);
  expect(layout.stageH).toBeGreaterThan(580);
  expect(layout.avatarLoaded).toBe(true);
  expect(layout.overlaps).toEqual([]);
  expect(errors).toEqual([]);
});

test('mapa: selecting a day draws the route, pins and the travelling avatar', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/?hoy=2026-12-22');
  await page.locator('.day-pill[data-date="2027-01-02"]').click();
  await expect(page.locator('.route-layer')).toHaveCount(1);
  await expect(page.locator('.pin-stop')).toHaveCount(3);
  await expect(page.locator('.vehicle-car')).toHaveCount(1);
  await expect(page.getByTestId('map-card')).toContainText('Muir Woods y Sausalito');
  await page.waitForTimeout(2600);
  await shot(page, '02-mapa-2ene');

  await page.locator('.day-pill[data-date="2026-12-28"]').click();
  await expect(page.locator('.vehicle-car')).toHaveCount(1);
  await page.waitForTimeout(2600);
  await shot(page, '03-mapa-28dic');

  // Also capture Day 1 (Sáb 26 Dic · Hoy) for 1:1 mobile header/map comparison.
  await page.goto('/?hoy=2026-12-26&intro=0');
  await expect(page.getByTestId('map-card')).toContainText('Conocemos la casa y el barrio');
  await page.waitForTimeout(1600);
  await shot(page, '03b-mapa-26dic-hoy');
  expect(errors).toEqual([]);
});

test('mapa: tapping landmarks opens the exact day', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/?hoy=2026-12-22');
  await page.waitForTimeout(500);

  await page.locator('.pin-dot[data-landmark="castello"]').click();
  const drawer = page.getByTestId('day-drawer');
  await expect(drawer.locator('#day-title')).toHaveText('Dom 3 Ene — Castello di Amorosa, en Napa');
  await expect(drawer.getByTestId('maps-castello')).toHaveAttribute('href', /query=38\.5584,-122\.5427/);
  await shot(page, '04-drawer-3ene');
  await drawer.getByRole('button', { name: 'Cerrar' }).click();
  await expect(drawer).toHaveCount(0);

  await page.locator('.day-pill.todos').click();
  await page.waitForTimeout(900);
  await page.locator('.pin-dot[data-landmark="bakerbeach"]').click();
  await expect(page.locator('#day-title')).toHaveText('Sáb 9 Ene — Baker Beach y despedida');
  await page.keyboard.press('Escape');

  await page.locator('.day-pill[data-date="2026-12-28"]').click();
  await page.waitForTimeout(1200);
  await page.locator('.pin-stop[data-landmark="johns"]').click({ force: true });
  await expect(page.locator('#day-title')).toHaveText('Lun 28 Dic — Costco, Market St, Union Square y aniversario');
  await expect(page.getByText("Cena de aniversario de Julio y Ana Maria en John's Grill 🎉").first()).toBeVisible();

  // Mark visited → stamp (aniversario) lands in the passport.
  await page.getByRole('button', { name: '🔖 Marcar visitado' }).last().click();
  await expect(page.getByText('¡Ya está en su pasaporte! 🎉')).toBeVisible();
  await page.keyboard.press('Escape');

  // Lombard appears on two days → chooser.
  await page.locator('.day-pill.todos').click();
  await page.waitForTimeout(900);
  await page.locator('.pin-dot[data-landmark="lombard"]').dispatchEvent('click');
  await expect(page.getByTestId('choose-pop')).toContainText('Sáb 2 Ene');
  await expect(page.getByTestId('choose-pop')).toContainText('Mar 5 Ene');
  expect(errors).toEqual([]);
});

test('mapa: home star shows our depa', async ({ page }) => {
  await page.goto('/?hoy=2026-12-22');
  await page.waitForTimeout(600);
  await page.locator('.pin-home').click();
  await expect(page.getByTestId('home-pop')).toContainText('150 Van Ness');
  await shot(page, '05-home-pop');
});

test('mapa: ▶ Recorrer el viaje plays day after day and pauses', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/?hoy=2026-12-22');
  await page.getByTestId('tour-btn').click();
  await expect(page.locator('.day-pill.active')).toHaveAttribute('data-date', '2026-12-26');
  await page.waitForTimeout(1800);
  await shot(page, '06-tour-26dic');
  await expect(page.locator('.day-pill.active')).toHaveAttribute('data-date', '2026-12-27', { timeout: 20_000 });
  await page.getByTestId('tour-btn').click();
  await expect(page.getByTestId('tour-btn')).toHaveText('▶ Recorrer el viaje');
  expect(errors).toEqual([]);
});

test('A+ large text toggle persists after reload', async ({ page }) => {
  await page.goto('/?hoy=2026-12-22');
  const size = () => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
  const base = await size();
  await page.getByRole('button', { name: 'Letra grande' }).click();
  expect(await size()).toBeGreaterThan(base * 1.15);
  await page.reload();
  expect(await size()).toBeGreaterThan(base * 1.15);
  await page.waitForTimeout(600);
  await shot(page, '07-mapa-A+');
  const overflowX = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflowX).toBeLessThanOrEqual(0);
  // The tab pills must stay fully visible in A+ mode.
  const tabsFit = await page.evaluate(() =>
    [...document.querySelectorAll('.view-switch button')].every((b) => {
      const r = b.getBoundingClientRect();
      return r.left >= 0 && r.right <= window.innerWidth + 0.5 && b.scrollWidth <= b.clientWidth + 1;
    }),
  );
  expect(tabsFit).toBe(true);
  await page.getByRole('button', { name: 'Letra normal' }).click();
  expect(await size()).toBeCloseTo(base, 0);
});

test('calendario: countdown, filters and "Ver en el mapa"', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/?hoy=2026-12-22#calendario');
  await expect(page.getByTestId('today-banner')).toContainText('¡Faltan 4 días para que lleguen!');
  await expect(page.getByTestId('day-card')).toHaveCount(16);
  await shot(page, '08-calendario');
  await page.locator('.filter-chip[data-filter="carro"]').click();
  await expect(page.getByTestId('day-card')).toHaveCount(5);
  await page.locator('.filter-chip[data-filter="casa"]').click();
  await expect(page.getByTestId('day-card')).toHaveCount(2);
  await page.locator('.filter-chip[data-filter="ciudad"]').click();
  await expect(page.getByTestId('day-card')).toHaveCount(9);
  await page.locator('.filter-chip[data-filter="todos"]').click();

  await page.getByRole('button', { name: /Antes de Viajar/ }).click();
  await expect(page.getByTestId('checklist-drawer')).toContainText('Pasaporte y visa vigentes');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /Plan B Lluvia/ }).click();
  await expect(page.getByTestId('planb-drawer')).toContainText('Blue Bottle');
  await shot(page, '09-planb');
  await page.keyboard.press('Escape');

  await page.getByTestId('day-card').nth(6).getByRole('button', { name: 'Ver en el mapa 🗺️' }).click();
  await expect(page).toHaveURL(/#mapa\/2027-01-01/);
  await expect(page.locator('.day-pill.active')).toHaveAttribute('data-date', '2027-01-01');
  const overflowX = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflowX).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('calendario: during the trip "Hoy" highlights the active day', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/?hoy=2026-12-25&pareja=pilar#calendario');
  await expect(page.getByTestId('today-banner')).toContainText('¡Bienvenidos hoy a San Francisco!');
  await page.goto('/?hoy=2026-12-25&pareja=julio#calendario');
  await expect(page.getByTestId('today-banner')).toContainText('¡Los esperamos este domingo 27 en San Francisco!');
  await page.goto('/?hoy=2026-12-29#calendario');
  await expect(page.getByTestId('today-banner')).toContainText('Mar 29 Dic: Día tranquilo en casa (lluvia)');
  await expect(page.locator('.cal-cell.is-today')).toHaveCount(1);
  await expect(page.locator('#card-2026-12-29')).toHaveClass(/is-today/);
  expect(errors).toEqual([]);
});

test('sorpresa 8 Ene: mystery card reveals the teaser only', async ({ page }) => {
  await page.goto('/?hoy=2026-12-22#calendario');
  await page.getByTestId('day-card').nth(13).getByRole('button', { name: 'Ver detalle 📋' }).click();
  const drawer = page.getByTestId('day-drawer');
  await expect(drawer.locator('#day-title')).toHaveText('Vie 8 Ene — Google y una sorpresa');
  await drawer.getByTestId('surprise-card').click();
  await expect(drawer.getByTestId('surprise-card')).toContainText('🤫 No les contamos más — ¡se revela el 8 de enero!');
  await expect(drawer).not.toContainText('Mozart');
  await expect(drawer).not.toContainText('Candlelight');
  await page.waitForTimeout(500);
  await shot(page, '10-sorpresa');
});

test('pasaporte: stamping persists after reload', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/?hoy=2026-12-22#pasaporte');
  await expect(page.locator('.stamp-btn')).toHaveCount(13);
  await page.getByTestId('stamp-embarcadero').click();
  await page.getByTestId('stamp-cascanueces').click();
  await expect(page.getByTestId('passport-count')).toContainText('2 de 13 sellos');
  await expect(page.getByTestId('share-passport-wa')).toHaveAttribute('href', /wa\.me/);
  await page.waitForTimeout(800);
  await shot(page, '11-pasaporte');
  await page.reload();
  await expect(page.getByTestId('stamp-embarcadero')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('passport-count')).toContainText('2 de 13 sellos');
  expect(errors).toEqual([]);
});

test('maletas por pareja: Pilar & Rolando and Julio & Ana Maria stay independent', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/?hoy=2026-12-22&pareja=julio#calendario');
  await page.getByRole('button', { name: /Antes de Viajar/ }).click();
  const drawer = page.getByTestId('checklist-drawer');
  await expect(drawer.getByTestId('couple-tab-julio-anamaria')).toHaveAttribute('aria-selected', 'true');

  // Check two items for Julio & Ana Maria.
  await drawer.getByText('Pasaporte y visa vigentes').click();
  await drawer.getByText('Casaca abrigadora (aquí corre viento)').click();
  await expect(drawer.getByTestId('couple-tab-julio-anamaria')).toContainText('2/20');
  await expect(drawer.getByTestId('couple-tab-pilar-rolando')).toContainText('0/20');

  // Switch to Pilar & Rolando and check one item.
  await drawer.getByTestId('couple-tab-pilar-rolando').click();
  await expect(drawer.getByTestId('couple-tab-pilar-rolando')).toHaveAttribute('aria-selected', 'true');
  await drawer.getByText('Seguro de viaje').click();
  await expect(drawer.getByTestId('couple-tab-pilar-rolando')).toContainText('1/20');
  await expect(drawer.getByTestId('couple-tab-julio-anamaria')).toContainText('2/20');
  await shot(page, '12-maleta-parejas');
  expect(errors).toEqual([]);
});

test('compartir: WhatsApp links, QR code and per-day WhatsApp share work cleanly', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/?hoy=2026-12-22');
  await page.getByTestId('open-share-btn').click();
  const share = page.getByTestId('share-drawer');
  await expect(share).toBeVisible();
  await expect(share.getByTestId('qr-svg')).toBeVisible();
  await expect(share.getByTestId('share-wa-btn')).toHaveAttribute('href', /wa\.me/);

  await share.getByTestId('share-target-pilar-rolando').click();
  await expect(share.getByTestId('share-wa-btn')).toHaveAttribute('href', /pareja%3Dpilar/);

  // Decode the rendered QR code using Chromium/Edge BarcodeDetector if available.
  const decodedQr = await page.evaluate(async () => {
    const BD = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => { detect: (img: HTMLCanvasElement) => Promise<{ rawValue: string }[]> } }).BarcodeDetector;
    if (!BD) return 'unsupported';
    const svg = document.querySelector('[data-testid="qr-svg"]') as SVGSVGElement;
    const xml = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    img.src = 'data:image/svg+xml;base64,' + btoa(xml);
    await new Promise((res, rej) => {
      img.onload = res;
      img.onerror = rej;
    });
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 400;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 400, 400);
    ctx.drawImage(img, 0, 0, 400, 400);
    const hits = await new BD({ formats: ['qr_code'] }).detect(canvas);
    return hits[0]?.rawValue ?? 'none';
  });
  if (decodedQr !== 'unsupported') {
    expect(decodedQr).toBe('https://gonzalovn93.github.io/sf-familia-2026/?pareja=pilar');
  }

  await shot(page, '13-compartir-qr');
  const overflowX = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflowX).toBeLessThanOrEqual(0);
  await page.keyboard.press('Escape');

  // Per-day WhatsApp button inside DayDetailDrawer.
  await page.locator('.pin-dot[data-landmark="muirwoods"]').click();
  await expect(page.getByTestId('share-day-wa')).toHaveAttribute('href', /wa\.me.*Muir%20Woods/);
  expect(errors).toEqual([]);
});

test('historia SF: daily 💡 notification popover and per-stop "¿Sabías que…?" disclosures work cleanly', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/?hoy=2026-12-26&intro=0');

  // Unread daily dot appears initially for Dec 26.
  await expect(page.getByTestId('daily-fact-dot')).toBeVisible();
  await page.getByTestId('daily-fact-btn').click();

  const pop = page.getByTestId('daily-fact-pop');
  await expect(pop).toBeVisible();
  await expect(pop).toContainText('Cascanueces');
  await expect(page.getByTestId('daily-fact-dot')).toHaveCount(0);
  await page.waitForTimeout(250);
  await shot(page, '14-historia-dia-pop');

  // Cycle to the next landmark fact of today (Hayes Valley -> demolished elevated freeway).
  await page.getByTestId('daily-fact-next').click();
  await expect(pop).toContainText('autopista elevada');

  // Jump straight into the DayDetailDrawer with that stop's story auto-expanded!
  await page.getByTestId('daily-fact-open-day').click();
  const drawer = page.getByTestId('day-drawer');
  await expect(drawer).toBeVisible();
  await expect(drawer.getByTestId('stop-fact-2026-12-26#0')).toHaveAttribute('open', '');
  await page.waitForTimeout(450);
  await shot(page, '15-historia-drawer');

  // Toggle all stories on/off with the "📖 Historias" header button.
  await drawer.getByTestId('toggle-all-facts').click();
  await expect(drawer.getByTestId('stop-fact-2026-12-26#4')).toHaveAttribute('open', '');
  await drawer.getByTestId('toggle-all-facts').click();
  await expect(drawer.getByTestId('stop-fact-2026-12-26#4')).not.toHaveAttribute('open', '');

  const overflowX = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflowX).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('domingo 27 consolidado: single Sunday day shows waterfront + Ghirardelli + Waymo to Trader Joes and keeps Golden Gate on Wed 30', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/?hoy=2026-12-27&intro=0');

  // Only one Sunday Dec 27 pill (no duplicate Domingo Power pill).
  await expect(page.locator('.day-pill[data-date="2026-12-27-power"]')).toHaveCount(0);
  await expect(page.locator('.day-pill[data-date="2026-12-27"]')).toHaveClass(/active/);

  await expect(page.locator('.route-layer')).toHaveCount(1);
  await expect(page.locator('.pin-stop')).toHaveCount(5);
  await expect(page.locator('.vehicle-car')).toHaveCount(1);
  await expect(page.getByTestId('map-card')).toContainText('Bahía, Ghirardelli, Waymo y los seis');
  await page.waitForTimeout(1600);
  await shot(page, '16-mapa-27dic-actualizado');

  // Header 💡 Historia leads with Ferry Building for Dec 27.
  await page.getByTestId('daily-fact-btn').click();
  await expect(page.getByTestId('daily-fact-pop')).toContainText('Giralda');
  await page.keyboard.press('Escape');

  // Open detail drawer and verify Waymo/taxi cues + "¿Sabías que…?" disclosures.
  await page.getByTestId('map-card').getByRole('button', { name: 'Ver día 📋' }).click();
  const drawer = page.getByTestId('day-drawer');
  await expect(drawer.locator('#day-title')).toHaveText('Dom 27 Dic — Bahía, Ghirardelli, Waymo y los seis');
  await expect(drawer.getByTestId('transport-2026-12-27#5')).toContainText('Waymo');
  await drawer.getByTestId('stop-fact-2026-12-27#4').locator('summary').click();
  await expect(drawer.getByTestId('stop-fact-2026-12-27#4')).toContainText('Lima');
  await page.waitForTimeout(300);
  await shot(page, '17-drawer-27dic-actualizado');
  await page.keyboard.press('Escape');

  // Calendar view has zero extra banners and keeps 16 clean day cards (with Golden Gate on Thu 31).
  await page.getByRole('tab', { name: /Calendario/ }).click();
  await expect(page.getByTestId('extra-day-card')).toHaveCount(0);
  await expect(page.getByTestId('day-card')).toHaveCount(16);
  await expect(page.locator('#card-2026-12-31')).toContainText('Golden Gate Bridge');
  // Opening Thu 31 drawer shows both Golden Gate and Año Nuevo passport stamps.
  await page.locator('#card-2026-12-31').getByRole('button', { name: 'Ver detalle 📋' }).click();
  await expect(page.getByTestId('day-drawer').locator('.day-stamp')).toHaveCount(2);
  await shot(page, '18-drawer-31dic-doble-sello');
  await page.keyboard.press('Escape');

  // Verify Wed 30 updated to Painted Ladies, Panhandle, Union Square and Thu 7 has dual stamps (galletas + matri).
  await expect(page.locator('#card-2026-12-30')).toContainText('Painted Ladies');
  await page.locator('#card-2027-01-07').getByRole('button', { name: 'Ver detalle 📋' }).click();
  await expect(page.getByTestId('day-drawer').locator('.day-stamp')).toHaveCount(2);
  await shot(page, '19-drawer-7ene-doble-sello');
  await page.keyboard.press('Escape');

  const overflowX = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflowX).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});
