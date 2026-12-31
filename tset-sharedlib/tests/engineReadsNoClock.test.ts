/**
 * The engine never reads a clock (HAT-737, ENG-1): the time is always `nowMs`, a parameter, so the
 * simulator can ask about any moment and every device asks on its own server-corrected clock. This
 * reads every file in `src/engine` and every file they import, and fails on a clock or a timer.
 */
import * as fs from 'fs';
import * as path from 'path';

const SRC = path.resolve(__dirname, '../src');
const CLOCK = /Date\.now\s*\(|new Date\s*\(\s*\)|performance\.now\s*\(|setTimeout\s*\(|setInterval\s*\(/;

/** A file and every file it imports code from in sharedlib, as paths. An `import type` runs nothing. */
function withImports(file: string, seen = new Set<string>()): Set<string> {
  if (seen.has(file)) return seen;
  seen.add(file);
  const text = fs.readFileSync(file, 'utf8');
  for (const [, typeOnly, spec] of text.matchAll(/^(?:import|export)\s+(type\s+)?[^;]*?from '(\.{1,2}\/[^']+)'/gms)) {
    if (typeOnly) continue;
    const base = path.resolve(path.dirname(file), spec);
    const found = [`${base}.ts`, path.join(base, 'index.ts'), base].find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
    if (found?.endsWith('.ts')) withImports(found, seen);
  }
  return seen;
}

describe('the engine reads no clock', () => {
  const engine = fs.readdirSync(path.join(SRC, 'engine')).filter((f) => f.endsWith('.ts')).map((f) => path.join(SRC, 'engine', f));
  const files = new Set(engine.flatMap((file) => [...withImports(file)]));

  it('reads the engine and what it imports', () => {
    expect(engine.length).toBeGreaterThan(0);
    expect([...files].some((f) => f.endsWith('deviceRuleModel.ts'))).toBe(true);
  });

  it('none of them reads the time or sets a timer', () => {
    const reads = [...files].flatMap((file) =>
      fs
        .readFileSync(file, 'utf8')
        .split('\n')
        .map((line, i) => ({ line: line.replace(/\/\/.*$/, ''), at: `${path.relative(SRC, file)}:${i + 1}` }))
        .filter(({ line }) => CLOCK.test(line))
        .map(({ at, line }) => `${at}: ${line.trim()}`),
    );
    expect(reads).toEqual([]);
  });
});
