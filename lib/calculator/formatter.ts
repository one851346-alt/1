import {
  MAX_SIGNIFICANT_DIGITS,
  OPERATOR_SPOKEN,
  OPERATOR_SYMBOLS,
  SCIENTIFIC_LOWER_THRESHOLD,
  SCIENTIFIC_UPPER_THRESHOLD,
} from './constants';
import { normalizePrecision } from './engine';
import type { CalculatorToken } from './types';

function addThousandsSeparators(integerDigits: string): string {
  return integerDigits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * Converts a finite calculation result into a canonical raw numeric string
 * suitable for state storage and subsequent editing or chaining.
 */
export function formatNumberToRaw(value: number): string {
  if (!Number.isFinite(value)) {
    return '0';
  }

  const normalized = normalizePrecision(value);
  if (normalized === 0) {
    return '0';
  }

  const absValue = Math.abs(normalized);
  if (absValue >= SCIENTIFIC_UPPER_THRESHOLD || absValue < SCIENTIFIC_LOWER_THRESHOLD) {
    const exp = normalized.toExponential(6);
    return exp.replace(/(\.\d*?[1-9])0+e/, '$1e').replace(/\.0+e/, 'e');
  }

  return String(normalized);
}

/**
 * Formats an in-progress input or evaluated raw number for visual display
 * with thousands grouping while preserving trailing decimals during entry.
 */
export function formatInputForDisplay(raw: string): string {
  if (!raw) {
    return '0';
  }

  // Scientific notation stays ungrouped for readability.
  if (raw.includes('e') || raw.includes('E')) {
    return raw;
  }

  const isNegative = raw.startsWith('-');
  const unsigned = isNegative ? raw.slice(1) : raw;
  const decimalIndex = unsigned.indexOf('.');

  if (decimalIndex === -1) {
    const grouped = addThousandsSeparators(unsigned || '0');
    return isNegative ? `-${grouped}` : grouped;
  }

  const integerPart = unsigned.slice(0, decimalIndex) || '0';
  const fractionalPart = unsigned.slice(decimalIndex + 1);
  const groupedInteger = addThousandsSeparators(integerPart);
  return `${isNegative ? '-' : ''}${groupedInteger}.${fractionalPart}`;
}

export function formatTokensForDisplay(tokens: readonly CalculatorToken[]): string {
  return tokens
    .map((token) =>
      token.type === 'number'
        ? formatInputForDisplay(token.raw)
        : OPERATOR_SYMBOLS[token.value],
    )
    .join(' ');
}

export function formatTokensForSpeech(tokens: readonly CalculatorToken[]): string {
  return tokens
    .map((token) =>
      token.type === 'number' ? token.raw : OPERATOR_SPOKEN[token.value],
    )
    .join(' ');
}

/**
 * Formats a final numeric value directly for display (used by tests and display).
 */
export function formatNumberForDisplay(value: number): string {
  if (!Number.isFinite(value)) {
    return 'Error';
  }

  const raw = formatNumberToRaw(value);
  if (raw.length > MAX_SIGNIFICANT_DIGITS + 6 && !raw.includes('e')) {
    return formatNumberToRaw(Number(value.toPrecision(MAX_SIGNIFICANT_DIGITS)));
  }

  return formatInputForDisplay(raw);
}
