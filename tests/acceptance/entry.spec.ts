import { test } from '@playwright/test';
import { enterFresh, expectResult } from './helpers';

test('[scn:entry.thousands-separators] long number shows separators', async ({ page }) => {
  await enterFresh(page, '1250.5');
  await expectResult(page, '1,250.5');
});
test('[scn:entry.leading-zeros-dropped] leading zeros dropped', async ({ page }) => {
  await enterFresh(page, '007');
  await expectResult(page, '7');
});
test('[scn:entry.decimal-point-first] decimal point first', async ({ page }) => {
  await enterFresh(page, '.');
  await expectResult(page, '0.');
});
test('[scn:entry.second-decimal-point-ignored] second decimal point ignored', async ({ page }) => {
  await enterFresh(page, '1.5.2');
  await expectResult(page, '1.52');
});
test('[scn:entry.sixteenth-digit-ignored] sixteenth digit ignored', async ({ page }) => {
  await enterFresh(page, '1234567890123456');
  await expectResult(page, '123,456,789,012,345');
});
