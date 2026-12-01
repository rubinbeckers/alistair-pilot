import { test, expect } from '@playwright/test';
import { enterFresh, key, open } from './helpers';

for (const [calc, text] of [['6 × 7 =', '42'], ['8 ÷ 0 =', "Can't divide by zero"]]) {
  test(`[scn:accessibility.result-announced] ${calc} announces ${text}`, async ({ page }) => {
    await enterFresh(page, calc);
    const announcer = page.getByTestId('calculator.announcer');
    await expect(announcer).toHaveAttribute('role', 'status');
    await expect(announcer).toHaveText(text);
  });
}

const names: [string, string][] = [
  ['divide', 'divide'], ['multiply', 'multiply'], ['minus', 'minus'], ['plus', 'plus'], ['equals', 'equals'],
  ['sign', 'plus or minus'], ['percent', 'percent'], ['delete', 'delete'], ['clear', 'clear'],
];
for (const [id, name] of names) {
  test(`[scn:accessibility.key-names] ${id} key is named ${name}`, async ({ page }) => {
    await open(page);
    await expect(key(page, id)).toHaveAccessibleName(name);
  });
}
