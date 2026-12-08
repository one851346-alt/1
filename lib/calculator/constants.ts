import type { BinaryOperator, CalculatorErrorCode, Digit } from './types';

export const MAX_INPUT_DIGITS = 16;
export const MAX_EXPRESSION_TOKENS = 63;
export const MAX_RAW_EXPRESSION_LENGTH = 256;
export const MAX_SIGNIFICANT_DIGITS = 12;

export const SCIENTIFIC_UPPER_THRESHOLD = 1e12;
export const SCIENTIFIC_LOWER_THRESHOLD = 1e-7;

export const OPERATOR_SYMBOLS: Readonly<Record<BinaryOperator, string>> = {
  '+': '+',
  '-': '−',
  '*': '×',
  '/': '÷',
};

export const OPERATOR_LABELS: Readonly<Record<BinaryOperator, string>> = {
  '+': 'Add',
  '-': 'Subtract',
  '*': 'Multiply',
  '/': 'Divide',
};

export const OPERATOR_SPOKEN: Readonly<Record<BinaryOperator, string>> = {
  '+': 'plus',
  '-': 'minus',
  '*': 'times',
  '/': 'divided by',
};

export const ERROR_MESSAGES: Readonly<Record<CalculatorErrorCode, string>> = {
  DIVISION_BY_ZERO: 'Cannot divide by zero',
  INVALID_EXPRESSION: 'Invalid expression',
  OVERFLOW: 'Result out of range',
  INPUT_LIMIT_EXCEEDED: 'Expression limit reached',
};

export const VALID_DIGITS: ReadonlySet<string> = new Set<Digit>([
  '0',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
]);

export const VALID_OPERATORS: ReadonlySet<string> = new Set<BinaryOperator>([
  '+',
  '-',
  '*',
  '/',
]);
