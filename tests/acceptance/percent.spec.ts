import { test } from '@playwright/test';
import { enterFresh, expectResult } from './helpers';

const rows = (slug: string, r: [string, string][]) =>
  r.forEach(([c, e]) => test(`[scn:${slug}] ${c} shows ${e}`, async ({ page }) => {
    await enterFresh(page, c);
    await expectResult(page, e);
  }));

rows('percent.add-or-subtract', [['200 − 10 % =', '180'], ['50 + 10 % =', '55']]);
rows('percent.of-preceding-calculation', [['20 × 3 + 10 % =', '66']]);
rows('percent.divides-by-hundred', [['50 × 10 % =', '5'], ['25 %', '0.25']]);
