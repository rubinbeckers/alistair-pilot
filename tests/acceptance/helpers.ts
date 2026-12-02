import { expect, type Page } from '@playwright/test';

const KEY: Record<string, string> = {
  '+': 'plus', '−': 'minus', '×': 'multiply', '÷': 'divide', '=': 'equals',
  '%': 'percent', '±': 'sign', '.': 'decimal',
};

export const key = (page: Page, name: string) => page.getByTestId(`calculator.key.${name}`);

export async function open(page: Page) {
  await page.goto('/');
  await expect(page.getByTestId('calculator.display')).toBeVisible();
}

/** Clicks on-screen keys for a sequence such as "1250 + 34.5 =". */
export async function enter(page: Page, sequence: string) {
  for (const token of sequence.split(/\s+/).filter(Boolean)) {
    for (const ch of token) {
      await key(page, KEY[ch] ?? ch).click();
    }
  }
}

export async function enterFresh(page: Page, sequence: string) {
  await open(page);
  await enter(page, sequence);
}

export const result = (page: Page) => page.getByTestId('calculator.result');
export const expression = (page: Page) => page.getByTestId('calculator.expression');

export async function expectResult(page: Page, text: string) {
  await expect(result(page)).toHaveText(text);
}
