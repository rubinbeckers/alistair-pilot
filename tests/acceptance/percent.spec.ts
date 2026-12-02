import { test } from '@playwright/test';
import { enterFresh, expectResult } from './helpers';

for (const [calc, res] of [['200 − 10 % =', '180'], ['50 + 10 % =', '55']]) {
  test('[scn:percent.add-or-subtract] ' + calc + ' shows ' + res, async ({ page }) => {
    await enterFresh(page, calc);
    await expectResult(page, res);
  });
}

for (const [calc, res] of [['20 × 3 + 10 % =', '66']]) {
  test('[scn:percent.of-preceding-calculation] ' + calc + ' shows ' + res, async ({ page }) => {
    await enterFresh(page, calc);
    await expectResult(page, res);
  });
}

for (const [calc, res] of [['50 × 10 % =', '5'], ['25 %', '0.25']]) {
  test('[scn:percent.divides-by-hundred] ' + calc + ' shows ' + res, async ({ page }) => {
    await enterFresh(page, calc);
    await expectResult(page, res);
  });
}
