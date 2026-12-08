import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { KEYPAD_KEYS } from '../../components/calculator/keypad-config';
import { evaluateExpression } from './index';

function collectSourceFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(fullPath));
    } else if (
      (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) &&
      !entry.name.endsWith('.test.ts') &&
      !entry.name.endsWith('.test.tsx')
    ) {
      files.push(fullPath);
    }
  }

  return files;
}

test('application source code contains zero unsafe evaluation, unsafe HTML, storage, or network calls', () => {
  const root = process.cwd();
  const sourceDirs = ['app', 'components', 'lib'].map((d) => path.join(root, d));
  const files = sourceDirs.flatMap((dir) => (fs.existsSync(dir) ? collectSourceFiles(dir) : []));

  assert.ok(files.length > 0, 'Expected application source files to be scanned');

  const forbiddenPatterns: ReadonlyArray<{ label: string; regex: RegExp }> = [
    { label: 'eval()', regex: /\beval\s*\(/ },
    { label: 'Function()', regex: /\bnew\s+Function\s*\(|\bFunction\s*\(/ },
    { label: 'dangerouslySetInnerHTML', regex: /dangerouslySetInnerHTML/ },
    { label: 'innerHTML assignment', regex: /\.innerHTML\s*=/ },
    { label: 'document.write', regex: /document\.write\s*\(/ },
    { label: 'localStorage', regex: /\blocalStorage\b/ },
    { label: 'sessionStorage', regex: /\bsessionStorage\b/ },
    { label: 'document.cookie', regex: /document\.cookie/ },
    { label: 'fetch() network call', regex: /\bfetch\s*\(/ },
  ];

  for (const filePath of files) {
    const content = fs.readFileSync(filePath, 'utf8');
    const relative = path.relative(root, filePath);
    for (const pattern of forbiddenPatterns) {
      assert.equal(
        pattern.regex.test(content),
        false,
        `Forbidden pattern "${pattern.label}" found in ${relative}`,
      );
    }
  }
});

test('keypad configuration contains all 20 required accessible keys with unique IDs', () => {
  assert.equal(KEYPAD_KEYS.length, 20);
  const ids = new Set(KEYPAD_KEYS.map((key) => key.id));
  assert.equal(ids.size, 20);

  for (const key of KEYPAD_KEYS) {
    if (key.variant !== 'digit' || key.id === 'decimal') {
      assert.ok(
        typeof key.ariaLabel === 'string' && key.ariaLabel.length > 0,
        `Non-digit key "${key.id}" must declare a descriptive ariaLabel`,
      );
    }
  }
});

test('expression evaluator blocks arbitrary code payloads', () => {
  const payloads = [
    'globalThis.process',
    '(() => 1)()',
    '1 + alert(1)',
    'constructor.constructor("return 1")()',
    '1 + [1]',
    '0x10 + 1',
    '1e1000',
  ];

  for (const payload of payloads) {
    const result = evaluateExpression(payload);
    assert.equal(result.ok, false, `Expected payload "${payload}" to be rejected`);
  }
});
