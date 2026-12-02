import { test, expect } from '@playwright/test';
import { enterFresh, expectResult, expression, key } from './helpers';

test('[scn:editing.delete-last-digit] delete last digit', async ({ page }) => {
  await enterFresh(page, '123');
  await key(page, 'delete').click();
  await expectResult(page, '12');
});
test('[scn:editing.delete-to-zero] delete to zero', async ({ page }) => {
  await enterFresh(page, '7');
  await key(page, 'delete').click();
  await expectResult(page, '0');
});
test('[scn:editing.delete-after-result-ignored] delete after result', async ({ page }) => {
  await enterFresh(page, '2 + 3 =');
  await key(page, 'delete').click();
  await expectResult(page, '5');
});
test('[scn:editing.delete-after-operator-ignored] delete after operator', async ({ page }) => {
  await enterFresh(page, '12 +');
  await key(page, 'delete').click();
  await expect(expression(page)).toHaveText('12 +');
  await expect(key(page, 'plus')).toHaveAttribute('aria-pressed', 'true');
});
test('[scn:editing.operator-replaced] operator replaced', async ({ page }) => {
  await enterFresh(page, '2 + × 3 =');
  await expect(expression(page)).toHaveText('2 × 3 =');
  await expectResult(page, '6');
});
test('[scn:editing.clear-resets] clear resets', async ({ page }) => {
  await enterFresh(page, '1250 + 34.5');
  await key(page, 'clear').click();
  await expectResult(page, '0');
  await expect(expression(page)).toHaveText('');
});
test('[scn:editing.clear-after-error] clear after error', async ({ page }) => {
  await enterFresh(page, '8 ÷ 0 =');
  await key(page, 'clear').click();
  await expectResult(page, '0');
});
test('[scn:editing.sign-of-entry] sign of entry', async ({ page }) => {
  await enterFresh(page, '25');
  await key(page, 'sign').click();
  await expectResult(page, '−25');
});
test('[scn:editing.sign-of-result] sign of result', async ({ page }) => {
  await enterFresh(page, '6 × 7 =');
  await key(page, 'sign').click();
  await expectResult(page, '−42');
});
test('[scn:editing.sign-before-digits] sign before digits', async ({ page }) => {
  await enterFresh(page, '10 ×');
  await key(page, 'sign').click();
  await expectResult(page, '−0');
});
test('[scn:editing.negative-number-in-calculation] negative number in calculation', async ({ page }) => {
  await enterFresh(page, '10 × ± 4 =');
  await expectResult(page, '−40');
});
