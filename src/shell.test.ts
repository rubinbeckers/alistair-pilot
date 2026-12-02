import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '..');
const designCss = 'docs/permanent/design/design.css';

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

const read = (path: string) => readFileSync(path, 'utf8');

describe('app shell', () => {
  it('no third-party hosts', () => {
    const files = [
      join(root, 'index.html'),
      ...filesUnder(join(root, 'src')),
      join(root, designCss),
    ];
    const offenders = files.filter((file) => /https?:\/\//.test(read(file)));
    expect(offenders).toEqual([]);
  });

  it('design tokens come from design.css', () => {
    const main = read(join(root, 'src/main.ts'));
    expect(main).toMatch(/import\s+['"](\.\.\/)+docs\/permanent\/design\/design\.css['"]/);
  });
});
