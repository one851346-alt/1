import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computePercentage,
  evaluateExpression,
  evaluateTokens,
  MAX_EXPRESSION_TOKENS,
  MAX_RAW_EXPRESSION_LENGTH,
  normalizePrecision,
  parseNumericOperand,
  tokenizeExpression,
} from './index';

test('basic arithmetic operations produce accurate results', () => {
  assert.deepEqual(evaluateExpression('2 + 3'), { ok: true, value: 5 });
  assert.deepEqual(evaluateExpression('9 - 4'), { ok: true, value: 5 });
  assert.deepEqual(evaluateExpression('6 * 7'), { ok: true, value: 42 });
  assert.deepEqual(evaluateExpression('20 / 5'), { ok: true, value: 4 });
  assert.deepEqual(evaluateExpression('0 + 0'), { ok: true, value: 0 });
  assert.deepEqual(evaluateExpression('0 * 100'), { ok: true, value: 0 });
  assert.deepEqual(evaluateExpression('9 − 4'), { ok: true, value: 5 });
  assert.deepEqual(evaluateExpression('6 × 7'), { ok: true, value: 42 });
  assert.deepEqual(evaluateExpression('20 ÷ 5'), { ok: true, value: 4 });
});

test('negative numbers and decimal arithmetic work accurately', () => {
  assert.deepEqual(evaluateExpression('4 - 9'), { ok: true, value: -5 });
  assert.deepEqual(evaluateExpression('-5 + 3'), { ok: true, value: -2 });
  assert.deepEqual(evaluateExpression('6 * -2'), { ok: true, value: -12 });
  assert.deepEqual(evaluateExpression('-2.5 * -4'), { ok: true, value: 10 });
  assert.deepEqual(evaluateExpression('2.5 * 2'), { ok: true, value: 5 });
  assert.deepEqual(evaluateExpression('7.5 / 2.5'), { ok: true, value: 3 });
  assert.deepEqual(evaluateExpression('1.25 + 2.75'), { ok: true, value: 4 });
  assert.deepEqual(evaluateExpression('5.5 - 2.25'), { ok: true, value: 3.25 });
});

test('floating-point precision artifacts are normalized safely', () => {
  assert.deepEqual(evaluateExpression('0.1 + 0.2'), { ok: true, value: 0.3 });
  assert.deepEqual(evaluateExpression('0.3 - 0.1'), { ok: true, value: 0.2 });
  assert.deepEqual(evaluateExpression('0.1 * 0.2'), { ok: true, value: 0.02 });
  assert.deepEqual(evaluateExpression('1.005 * 100'), { ok: true, value: 100.5 });
  assert.deepEqual(evaluateExpression('0.14 * 100'), { ok: true, value: 14 });
  assert.equal(Object.is(normalizePrecision(-0), 0), true);
  assert.equal(normalizePrecision(10000000000001), 10000000000001);
});

test('operator precedence and left-to-right associativity are enforced', () => {
  assert.deepEqual(evaluateExpression('2 + 3 * 4'), { ok: true, value: 14 });
  assert.deepEqual(evaluateExpression('20 - 12 / 4 + 2 * 3'), { ok: true, value: 23 });
  assert.deepEqual(evaluateExpression('100 / 10 / 2'), { ok: true, value: 5 });
  assert.deepEqual(evaluateExpression('10 - 3 - 2'), { ok: true, value: 5 });
  assert.deepEqual(evaluateExpression('2 + 3 * 4 / 2 - 1'), { ok: true, value: 7 });
});

test('large valid numbers and small decimal results are handled accurately', () => {
  assert.deepEqual(evaluateExpression('1000000 * 1000000'), { ok: true, value: 1e12 });
  assert.deepEqual(evaluateExpression('1 / 1000000'), { ok: true, value: 1e-6 });
  assert.deepEqual(evaluateExpression('1 / 3'), { ok: true, value: 0.333333333333 });
});

test('percentage conversion divides by 100 accurately and rejects non-finite values', () => {
  assert.deepEqual(computePercentage(50), { ok: true, value: 0.5 });
  assert.deepEqual(computePercentage(-25), { ok: true, value: -0.25 });
  assert.deepEqual(computePercentage(0), { ok: true, value: 0 });
  assert.deepEqual(computePercentage(12.5), { ok: true, value: 0.125 });

  const infResult = computePercentage(Number.POSITIVE_INFINITY);
  assert.equal(infResult.ok, false);
  if (!infResult.ok) {
    assert.equal(infResult.error.code, 'OVERFLOW');
  }
});

test('division by zero returns a controlled error without throwing', () => {
  const direct = evaluateExpression('10 / 0');
  assert.equal(direct.ok, false);
  if (!direct.ok) {
    assert.equal(direct.error.code, 'DIVISION_BY_ZERO');
    assert.equal(direct.error.message, 'Cannot divide by zero');
  }

  const chained = evaluateExpression('2 + 8 / 0');
  assert.equal(chained.ok, false);
  if (!chained.ok) {
    assert.equal(chained.error.code, 'DIVISION_BY_ZERO');
  }
});

test('malformed, empty, incomplete, and unexpected expressions are rejected safely', () => {
  const invalidCases = [
    '',
    '   ',
    '5 +',
    '* 4',
    '+ 4',
    '2 + * 3',
    '1.2.3 + 4',
    '. + 1',
    'alert(1)',
    'process.exit(1)',
    '1; console.log(1)',
    'Math.pow(2, 3)',
    'eval("1+1")',
    'new Function("return 1")()',
    '__proto__',
  ];

  for (const expr of invalidCases) {
    const result = evaluateExpression(expr);
    assert.equal(result.ok, false, `Expected "${expr}" to be rejected`);
    if (!result.ok) {
      assert.equal(result.error.code, 'INVALID_EXPRESSION');
    }
  }
});

test('non-finite overflow and length limits return controlled errors', () => {
  const overflow = evaluateTokens([
    { type: 'number', value: 1e308, raw: '1e308' },
    { type: 'operator', value: '*' },
    { type: 'number', value: 10, raw: '10' },
  ]);
  assert.equal(overflow.ok, false);
  if (!overflow.ok) {
    assert.equal(overflow.error.code, 'OVERFLOW');
  }

  const nanToken = evaluateTokens([
    { type: 'number', value: Number.NaN, raw: 'NaN' },
  ]);
  assert.equal(nanToken.ok, false);

  const tooLongRaw = '1+'.repeat(MAX_RAW_EXPRESSION_LENGTH);
  const longRawResult = tokenizeExpression(tooLongRaw);
  assert.equal(longRawResult.ok, false);
  if (!longRawResult.ok) {
    assert.equal(longRawResult.error.code, 'INPUT_LIMIT_EXCEEDED');
  }

  const tooManyTokens = Array.from({ length: MAX_EXPRESSION_TOKENS + 2 }, (_, idx) =>
    idx % 2 === 0
      ? ({ type: 'number' as const, value: 1, raw: '1' })
      : ({ type: 'operator' as const, value: '+' as const }),
  );
  const longTokenResult = evaluateTokens(tooManyTokens);
  assert.equal(longTokenResult.ok, false);
  if (!longTokenResult.ok) {
    assert.equal(longTokenResult.error.code, 'INPUT_LIMIT_EXCEEDED');
  }
});

test('parseNumericOperand strictly validates numeric strings', () => {
  assert.equal(parseNumericOperand('42'), 42);
  assert.equal(parseNumericOperand('-3.14'), -3.14);
  assert.equal(parseNumericOperand('5.'), 5);
  assert.equal(parseNumericOperand('1.5e+12'), 1.5e12);
  assert.equal(parseNumericOperand(''), null);
  assert.equal(parseNumericOperand('-'), null);
  assert.equal(parseNumericOperand('.'), null);
  assert.equal(parseNumericOperand('12px'), null);
  assert.equal(parseNumericOperand('Infinity'), null);
  assert.equal(parseNumericOperand('NaN'), null);
});
