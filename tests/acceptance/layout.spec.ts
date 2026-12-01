import { test, expect } from '@playwright/test';
import { open } from './helpers';

const names = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'decimal', 'plus', 'minus', 'multiply',
  'divide', 'equals', 'percent', 'sign', 'delete', 'clear'];
const screens: [string, number, number][] = [
  ['phone, portrait', 360, 640], ['phone, landscape', 640, 360], ['laptop', 1280, 800],
];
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

    const targets = ['calculator.display', ...names.map((n) => `calculator.key.${n}`)];
    for (const id of targets) {
      const box = await page.getByTestId(id).boundingBox();
      expect(box, id).not.toBeNull();
      expect(box!.x, id).toBeGreaterThanOrEqual(0);
      expect(box!.y, id).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width, id).toBeLessThanOrEqual(width);
      expect(box!.y + box!.height, id).toBeLessThanOrEqual(height);
    }
    const overflow = await page.evaluate(() => {
      const d = document.documentElement;
      return { x: d.scrollWidth - d.clientWidth, y: d.scrollHeight - d.clientHeight };
    });
    expect(overflow.x).toBeLessThanOrEqual(0);
    expect(overflow.y).toBeLessThanOrEqual(0);

    // ADR 0007: no request to any host other than the app's own.
    expect([...hosts].filter((h) => h !== new URL(baseURL!).host)).toEqual([]);
  });
}
