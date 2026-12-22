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
  await expect(page.getByText('Nada es obligatorio: si un día quieren descansar, descansamos.')).toBeVisible();
  await expect(page.getByTestId('map-svg')).toBeVisible();
  await page.waitForTimeout(900);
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
      stageH: stage.height,
      avatarLoaded: !!avatarImg && avatarImg.complete && avatarImg.naturalWidth > 0,
      overlaps,
    };
  });
  expect(layout.overflowX).toBeLessThanOrEqual(0);
  expect(layout.svgInside).toBe(true);
  expect(layout.stripVisible).toBe(true);
  expect(layout.cardBelowHeader).toBe(true);
  expect(layout.stageH).toBeGreaterThan(280);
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
  await expect(page.locator('.vehicle-cablecar')).toHaveCount(1);
  await page.waitForTimeout(2600);
  await shot(page, '03-mapa-28dic');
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
  await expect(page.locator('#day-title')).toHaveText('Lun 28 Dic — City Hall y la bahía');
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
  await expect(page.getByTestId('day-card')).toHaveCount(3);
  await page.locator('.filter-chip[data-filter="ciudad"]').click();
  await expect(page.getByTestId('day-card')).toHaveCount(8);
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
  await page.goto('/?hoy=2026-12-29#calendario');
  await expect(page.getByTestId('today-banner')).toContainText('Mar 29 Dic: Chinatown y North Beach');
  await expect(page.locator('.cal-cell.is-today')).toHaveCount(1);
  await expect(page.locator('#card-2026-12-29')).toHaveClass(/is-today/);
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
  await expect(page.locator('.stamp-btn')).toHaveCount(12);
  await page.getByTestId('stamp-goldengate').click();
  await page.getByTestId('stamp-cascanueces').click();
  await expect(page.getByTestId('passport-count')).toContainText('2 de 12 sellos');
  await page.waitForTimeout(800);
  await shot(page, '11-pasaporte');
  await page.reload();
  await expect(page.getByTestId('stamp-goldengate')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('passport-count')).toContainText('2 de 12 sellos');
  expect(errors).toEqual([]);
});
