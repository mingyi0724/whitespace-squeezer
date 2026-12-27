import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  closeSync, mkdtempSync, openSync, readFileSync, rmSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const main = fileURLToPath(new URL('./main.ts', import.meta.url));
const dir = mkdtempSync(join(tmpdir(), 'whitespace-squeezer-'));
const input = join(dir, 'input file.txt');
after(() => rmSync(dir, { recursive: true, force: true }));

function run(args, output = 'pipe') {
  const result = spawnSync(process.execPath, [main, ...args], {
    stdio: ['ignore', output, 'pipe'],
  });
  if (result.error) throw result.error;
  return result;
}

function check(inputText, expected) {
  writeFileSync(input, inputText);
  const result = run([input]);
  assert.equal(result.status, 0, result.stderr.toString());
  assert.deepEqual(result.stdout, Buffer.from(expected));
}

const cases = [
  ['empty file', '', ''],
  ['spaces and tabs only', ' \t \t   ', ''],
  ['mixed runs and single tabs', 'a   b\tc\t \t  d', 'a b c d'],
  ['trim both ends of each line', '\ta  \n b\t \n\t c\t', 'a\nb\nc'],
  ['blank lines and final newlines', '\n \t\n\n  x\n\t\n\n', '\n\n\nx\n\n\n'],
  ['no trailing newline', 'first\n last  word\t ', 'first\nlast word'],
  ['whitespace after final LF', 'a\n \t ', 'a\n'],
  ['unchanged text', 'one two\nthree\n', 'one two\nthree\n'],
  ['Unicode and nonbreaking spaces', ' \t猫\t  café  🧩\n \u00a0x\u3000\t', '猫 café 🧩\n\u00a0x\u3000'],
  ['other control bytes', '\t\0  \v\t\f \n', '\0 \v \f\n'],
];
for (const [name, source, expected] of cases) {
  test(name, () => check(source, expected));
}

test('reject missing and extra arguments', () => {
  writeFileSync(input, 'unused');
  for (const args of [[], [input, input]]) {
    const result = run(args);
    assert.equal(result.status, 1);
    assert.equal(result.stdout.length, 0);
    assert.match(result.stderr.toString(), /Usage/);
  }
});

test('50 MB generated input', (t) => {
  const block = Buffer.from('  \talpha    beta\t\t gamma  \n  \t  \n \tfoo\t bar     \t\n');
  const normalized = Buffer.from('alpha beta gamma\n\nfoo bar\n');
  const copies = 1_000_000;
  const size = block.length * copies;
  assert.equal(size, 50_000_000);
  writeFileSync(input, Buffer.alloc(size, block));

  const output = join(dir, 'output.txt');
  const fd = openSync(output, 'w');
  try {
    const start = performance.now();
    const result = run([input], fd);
    const ms = performance.now() - start;
    assert.equal(result.status, 0, result.stderr.toString());
    t.diagnostic('Node ' + process.version + ' | 50 MB in ' + ms.toFixed(1) +
      ' ms | ' + (50_000 / ms).toFixed(1) + ' MB/s');
  } finally {
    closeSync(fd);
  }

  const actual = readFileSync(output);
  assert.equal(actual.length, normalized.length * copies);
  assert.ok(actual.equals(Buffer.alloc(actual.length, normalized)), 'output bytes differ');
});
