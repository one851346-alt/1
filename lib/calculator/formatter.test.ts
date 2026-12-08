import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatInputForDisplay,
  formatNumberForDisplay,
  formatNumberToRaw,
  formatTokensForDisplay,
  formatTokensForSpeech,
} from './index';

test('formatInputForDisplay formats integers and decimals with thousands separators', () => {
  assert.equal(formatInputForDisplay('0'), '0');
  assert.equal(formatInputForDisplay('1234'), '1,234');
  assert.equal(formatInputForDisplay('-1234567.89'), '-1,234,567.89');
  assert.equal(formatInputForDisplay('0.'), '0.');
  assert.equal(formatInputForDisplay('-0.'), '-0.');
  assert.equal(formatInputForDisplay('12.00'), '12.00');
  assert.equal(formatInputForDisplay('1.23e+15'), '1.23e+15');
});

test('formatNumberToRaw removes trailing zeros and uses scientific notation beyond thresholds', () => {
  assert.equal(formatNumberToRaw(0), '0');
  assert.equal(formatNumberToRaw(-0), '0');
  assert.equal(formatNumberToRaw(2.5), '2.5');
  assert.equal(formatNumberToRaw(1e12), '1e+12');
  assert.equal(formatNumberToRaw(1e-8), '1e-8');
  assert.equal(formatNumberToRaw(1.2345e14), '1.2345e+14');
});

test('formatNumberForDisplay safely handles finite and non-finite numbers', () => {
  assert.equal(formatNumberForDisplay(4200), '4,200');
  assert.equal(formatNumberForDisplay(-0.5), '-0.5');
  assert.equal(formatNumberForDisplay(Number.NaN), 'Error');
  assert.equal(formatNumberForDisplay(Number.POSITIVE_INFINITY), 'Error');
});

test('token formatters render visual symbols and natural screen-reader speech', () => {
  const tokens = [
    { type: 'number' as const, value: 2, raw: '2' },
    { type: 'operator' as const, value: '+' as const },
    { type: 'number' as const, value: 3, raw: '3' },
    { type: 'operator' as const, value: '*' as const },
    { type: 'number' as const, value: 4, raw: '4' },
  ];

  assert.equal(formatTokensForDisplay(tokens), '2 + 3 × 4');
  assert.equal(formatTokensForSpeech(tokens), '2 plus 3 times 4');
});
