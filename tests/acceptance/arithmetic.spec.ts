import { test, expect } from '@playwright/test';
import { enter, enterFresh, expectResult, expression, key } from './helpers';

const table = (slug: string, rows: [string, string][]) =>
  rows.forEach(([calc, res]) =>
    test(`[scn:${slug}] ${calc} shows ${res}`, async ({ page }) => {
      await enterFresh(page, calc);
      await expectResult(page, res);
    }));

table('arithmetic.basic-operations', [
  ['1250 + 34.5 =', '1,284.5'], ['100 − 37 =', '63'], ['12 × 7 =', '84'], ['84.60 ÷ 3 =', '28.2'],
]);
table('arithmetic.multiplication-before-addition', [['2 + 3 × 4 =', '14']]);
table('arithmetic.same-rank-left-to-right', [['10 − 4 − 3 =', '3'], ['100 ÷ 10 ÷ 2 =', '5']]);
table('arithmetic.long-mixed-calculation', [['8 + 6 ÷ 3 − 2 × 1.5 =', '7']]);
table('arithmetic.decimals-exact', [
  ['0.1 + 0.2 =', '0.3'], ['1.10 × 3 =', '3.3'], ['1 ÷ 3 =', '0.333333333333'], ['2 ÷ 3 =', '0.666666666667'],
]);
table('arithmetic.scientific-notation', [
  ['123456789 × 1000000000000 =', '1.23456789e+20'], ['1 ÷ 10000000 =', '1e-7'], ['1 ÷ 1000000 =', '0.000001'],
]);
table('arithmetic.divide-by-zero-message', [['8 ÷ 0 =', "Can't divide by zero"]]);
table('arithmetic.operator-first-uses-zero', [['− 5 =', '−5']]);
table('arithmetic.trailing-operator-ignored', [['5 + =', '5']]);

test('[scn:arithmetic.expression-while-entering] expression while entering', async ({ page }) => {
  await enterFresh(page, '1250 + 34.5');
  await expect(expression(page)).toHaveText('1,250 + 34.5');
  await expectResult(page, '34.5');
});
test('[scn:arithmetic.expression-after-result] expression after result', async ({ page }) => {
  await enterFresh(page, '1250 + 34.5 =');
  await expect(expression(page)).toHaveText('1,250 + 34.5 =');
  await expectResult(page, '1,284.5');
});
test('[scn:arithmetic.waiting-operator-selected] waiting operator selected', async ({ page }) => {
  await enterFresh(page, '12 +');
  await expect(key(page, 'plus')).toHaveAttribute('aria-pressed', 'true');
});
test('[scn:arithmetic.operator-deselected-on-next-number] operator deselected', async ({ page }) => {
  await enterFresh(page, '12 +');
  await enter(page, '3');
  for (const op of ['plus', 'minus', 'multiply', 'divide'])
    await expect(key(page, op)).toHaveAttribute('aria-pressed', 'false');
});
test('[scn:arithmetic.digit-after-error-starts-fresh] digit after error', async ({ page }) => {
  await enterFresh(page, '8 ÷ 0 =');
  await enter(page, '5 + 1 =');
  await expectResult(page, '6');
});
test('[scn:arithmetic.other-keys-ignored-after-error] operator ignored after error', async ({ page }) => {
  await enterFresh(page, '8 ÷ 0 =');
  await enter(page, '+');
  await expectResult(page, "Can't divide by zero");
});
test('[scn:arithmetic.operator-continues-from-result] operator continues', async ({ page }) => {
  await enterFresh(page, '6 × 7 =');
  await enter(page, '+ 8 =');
  await expect(expression(page)).toHaveText('42 + 8 =');
  await expectResult(page, '50');
});
test('[scn:arithmetic.digit-after-result-starts-fresh] digit after result', async ({ page }) => {
  await enterFresh(page, '6 × 7 =');
  await enter(page, '5 + 1 =');
  await expectResult(page, '6');
});
test('[scn:arithmetic.repeated-equals-changes-nothing] repeated equals', async ({ page }) => {
  await enterFresh(page, '2 + 3 =');
  await enter(page, '=');
  await expect(expression(page)).toHaveText('2 + 3 =');
  await expectResult(page, '5');
});
