import { test, expect } from '@playwright/test';
import { enterFresh, expectResult, expression, key, open } from './helpers';

const cases: [string, string][] = [
  ['84.60/3 Enter', '28.2'], ['2+3*4=', '14'], ['100-37 Enter', '63'], ['1,5*2 Enter', '3'], ['200-10% Enter', '180'],
];
for (const [typed, res] of cases) {
  test(`[scn:keyboard.type-calculation] ${typed} shows ${res}`, async ({ page }) => {
    await open(page);
    for (const part of typed.split(' ')) {
      if (part === 'Enter') await page.keyboard.press('Enter');
      else await page.keyboard.type(part);
    }
    await expectResult(page, res);
  });
}
test('[scn:keyboard.escape-clears] escape clears', async ({ page }) => {
  await enterFresh(page, '1250 + 34.5');
  await page.keyboard.press('Escape');
  await expectResult(page, '0');
  await expect(expression(page)).toHaveText('');
});
test('[scn:keyboard.backspace-deletes] backspace deletes', async ({ page }) => {
  await enterFresh(page, '123');
  await page.keyboard.press('Backspace');
  await expectResult(page, '12');
});
test('[scn:keyboard.key-shows-pressed] typed key shows pressed', async ({ page }) => {
  await open(page);
  await page.keyboard.type('7');
  await expect(key(page, '7')).toHaveAttribute('data-pressed', 'true');
});
