import { test, expect, type Page } from '@playwright/test';
import { enter, key, open } from './helpers';

const names = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'decimal', 'plus', 'minus', 'multiply',
  'divide', 'equals', 'percent', 'sign', 'delete', 'clear'];
const screens: [string, number, number][] = [
  ['phone, portrait', 360, 640], ['phone, landscape', 640, 360], ['laptop', 1280, 800],
];
// Long values: a 15-digit entry, a long fraction, and a long expression with a scientific result.
const longInputs = ['123456789012345', '1 ÷ 3 =', '123456789 × 1000000000000 ='];

async function expectFitsWithoutScrolling(page: Page, width: number, height: number, shown: string) {
  const targets = ['calculator.display', ...names.map((n) => `calculator.key.${n}`)];
  for (const id of targets) {
    const label = `${id} (${shown})`;
    const box = await page.getByTestId(id).boundingBox();
    expect(box, label).not.toBeNull();
    expect(box!.x, label).toBeGreaterThanOrEqual(0);
    expect(box!.y, label).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width, label).toBeLessThanOrEqual(width);
    expect(box!.y + box!.height, label).toBeLessThanOrEqual(height);
  }
  const overflow = await page.evaluate(() => {
    const d = document.documentElement;
    return { x: d.scrollWidth - d.clientWidth, y: d.scrollHeight - d.clientHeight };
  });
  expect(overflow.x, shown).toBeLessThanOrEqual(0);
  expect(overflow.y, shown).toBeLessThanOrEqual(0);
}

for (const [screen, width, height] of screens) {
  test(`[scn:layout.no-scrolling] ${screen} ${width}x${height}`, async ({ page, baseURL }) => {
    const hosts = new Set<string>();
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) hosts.add(new URL(r.url()).host);
    });
    await page.setViewportSize({ width, height });
    await open(page);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForLoadState('networkidle');

    await expectFitsWithoutScrolling(page, width, height, 'fresh');
    for (const input of longInputs) {
      await key(page, 'clear').click();
      await enter(page, input);
      await expectFitsWithoutScrolling(page, width, height, input);
    }

    // ADR 0007: no request to any host other than the app's own.
    expect([...hosts].filter((h) => h !== new URL(baseURL!).host)).toEqual([]);
  });
}
