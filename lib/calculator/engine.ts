import {
  ERROR_MESSAGES,
  MAX_EXPRESSION_TOKENS,
  MAX_RAW_EXPRESSION_LENGTH,
  MAX_SIGNIFICANT_DIGITS,
  VALID_OPERATORS,
} from './constants';
import type {
  BinaryOperator,
  CalculatorError,
  CalculatorErrorCode,
  CalculatorToken,
  EvaluationResult,
} from './types';

export function createCalculatorError(
  code: CalculatorErrorCode,
  customMessage?: string,
): CalculatorError {
  return {
    code,
    message: customMessage ?? ERROR_MESSAGES[code],
  };
}

/**
 * Normalizes IEEE-754 floating-point representation artifacts (e.g., 0.1 + 0.2)
 * without altering exact safe integers or truncating valid scientific magnitudes.
 */
export function normalizePrecision(value: number): number {
  if (!Number.isFinite(value)) {
    return value;
  }

  if (Object.is(value, -0) || value === 0) {
    return 0;
  }

  if (Number.isInteger(value) && Math.abs(value) <= Number.MAX_SAFE_INTEGER) {
    return value;
  }

  const normalized = Number(value.toPrecision(MAX_SIGNIFICANT_DIGITS));
  return Object.is(normalized, -0) ? 0 : normalized;
}

export function isValidOperator(value: string): value is BinaryOperator {
  return VALID_OPERATORS.has(value);
}

export function parseNumericOperand(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed.length === 0 || trimmed === '-' || trimmed === '.' || trimmed === '-.') {
    return null;
  }

  // Strict decimal/scientific numeric grammar without eval or loose parseFloat suffixes.
  if (!/^-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(trimmed)) {
    return null;
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    return null;
  }

  return Object.is(parsed, -0) ? 0 : parsed;
}

function applyBinaryOperation(
  left: number,
  operator: BinaryOperator,
  right: number,
): EvaluationResult {
  if (!Number.isFinite(left) || !Number.isFinite(right)) {
    return { ok: false, error: createCalculatorError('OVERFLOW') };
  }

  let rawResult: number;

  switch (operator) {
    case '+':
      rawResult = left + right;
      break;
    case '-':
      rawResult = left - right;
      break;
    case '*':
      rawResult = left * right;
      break;
    case '/':
      if (right === 0) {
        return { ok: false, error: createCalculatorError('DIVISION_BY_ZERO') };
      }
      rawResult = left / right;
      break;
  }

  if (!Number.isFinite(rawResult)) {
    return { ok: false, error: createCalculatorError('OVERFLOW') };
  }

  return { ok: true, value: normalizePrecision(rawResult) };
}

/**
 * Evaluates a validated sequence of alternating number and operator tokens
 * using conventional operator precedence (* and / before + and -, left-to-right).
 */
export function evaluateTokens(tokens: readonly CalculatorToken[]): EvaluationResult {
  if (tokens.length === 0) {
    return { ok: false, error: createCalculatorError('INVALID_EXPRESSION') };
  }

  if (tokens.length > MAX_EXPRESSION_TOKENS) {
    return { ok: false, error: createCalculatorError('INPUT_LIMIT_EXCEEDED') };
  }

  // Must start and end with a number, alternating number / operator / number.
  if (tokens.length % 2 === 0) {
    return { ok: false, error: createCalculatorError('INVALID_EXPRESSION') };
  }

  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (i % 2 === 0) {
      if (token.type !== 'number' || !Number.isFinite(token.value)) {
        return { ok: false, error: createCalculatorError('INVALID_EXPRESSION') };
      }
    } else if (token.type !== 'operator' || !isValidOperator(token.value)) {
      return { ok: false, error: createCalculatorError('INVALID_EXPRESSION') };
    }
  }

  // Pass 1: Resolve multiplication and division left-to-right.
  const firstToken = tokens[0];
  if (firstToken.type !== 'number') {
    return { ok: false, error: createCalculatorError('INVALID_EXPRESSION') };
  }

  const reducedNumbers: number[] = [firstToken.value];
  const reducedOperators: BinaryOperator[] = [];

  for (let i = 1; i < tokens.length; i += 2) {
    const operatorToken = tokens[i];
    const rightToken = tokens[i + 1];

    if (operatorToken.type !== 'operator' || rightToken.type !== 'number') {
      return { ok: false, error: createCalculatorError('INVALID_EXPRESSION') };
    }

    if (operatorToken.value === '*' || operatorToken.value === '/') {
      const leftValue = reducedNumbers[reducedNumbers.length - 1];
      const step = applyBinaryOperation(leftValue, operatorToken.value, rightToken.value);
      if (!step.ok) {
        return step;
      }
      reducedNumbers[reducedNumbers.length - 1] = step.value;
    } else {
      reducedOperators.push(operatorToken.value);
      reducedNumbers.push(rightToken.value);
    }
  }

  // Pass 2: Resolve addition and subtraction left-to-right.
  let accumulator = reducedNumbers[0];
  for (let i = 0; i < reducedOperators.length; i += 1) {
    const step = applyBinaryOperation(accumulator, reducedOperators[i], reducedNumbers[i + 1]);
    if (!step.ok) {
      return step;
    }
    accumulator = step.value;
  }

  if (!Number.isFinite(accumulator)) {
    return { ok: false, error: createCalculatorError('OVERFLOW') };
  }

  return { ok: true, value: normalizePrecision(accumulator) };
}

function normalizeOperatorChar(char: string): BinaryOperator | null {
  switch (char) {
    case '+':
      return '+';
    case '-':
    case '−':
      return '-';
    case '*':
    case '×':
      return '*';
    case '/':
    case '÷':
      return '/';
    default:
      return null;
  }
}

/**
 * Safely tokenizes a raw arithmetic string using a strict deterministic lexer.
 * Rejects any unsupported character, malformed number, or length overflow.
 */
export function tokenizeExpression(
  input: string,
): { readonly ok: true; readonly tokens: readonly CalculatorToken[] } | { readonly ok: false; readonly error: CalculatorError } {
  if (typeof input !== 'string') {
    return { ok: false, error: createCalculatorError('INVALID_EXPRESSION') };
  }

  const trimmed = input.trim();
  if (trimmed.length === 0) {
    return { ok: false, error: createCalculatorError('INVALID_EXPRESSION') };
  }

  if (trimmed.length > MAX_RAW_EXPRESSION_LENGTH) {
    return { ok: false, error: createCalculatorError('INPUT_LIMIT_EXCEEDED') };
  }

  const tokens: CalculatorToken[] = [];
  let index = 0;
  let expectingNumber = true;

  while (index < trimmed.length) {
    const char = trimmed[index];

    if (char === ' ' || char === '\t' || char === '\n' || char === '\r') {
      index += 1;
      continue;
    }

    if (expectingNumber) {
      const start = index;
      let hasDigits = false;
      let hasDecimal = false;

      if (trimmed[index] === '-' || trimmed[index] === '−') {
        index += 1;
      }

      while (index < trimmed.length) {
        const current = trimmed[index];
        if (current >= '0' && current <= '9') {
          hasDigits = true;
          index += 1;
        } else if (current === '.') {
          if (hasDecimal) {
            return { ok: false, error: createCalculatorError('INVALID_EXPRESSION') };
          }
          hasDecimal = true;
          index += 1;
        } else {
          break;
        }
      }

      if (!hasDigits) {
        return { ok: false, error: createCalculatorError('INVALID_EXPRESSION') };
      }

      const rawSlice = trimmed.slice(start, index).replace('−', '-');
      const value = parseNumericOperand(rawSlice);
      if (value === null) {
        return { ok: false, error: createCalculatorError('INVALID_EXPRESSION') };
      }

      tokens.push({ type: 'number', value, raw: rawSlice });
      expectingNumber = false;
    } else {
      const operator = normalizeOperatorChar(char);
      if (operator === null) {
        return { ok: false, error: createCalculatorError('INVALID_EXPRESSION') };
      }

      tokens.push({ type: 'operator', value: operator });
      index += 1;
      expectingNumber = true;
    }

    if (tokens.length > MAX_EXPRESSION_TOKENS) {
      return { ok: false, error: createCalculatorError('INPUT_LIMIT_EXCEEDED') };
    }
  }

  if (expectingNumber || tokens.length === 0) {
    return { ok: false, error: createCalculatorError('INVALID_EXPRESSION') };
  }

  return { ok: true, tokens };
}

/**
 * Safely parses and evaluates a complete arithmetic expression string.
 */
export function evaluateExpression(input: string): EvaluationResult {
  const tokenized = tokenizeExpression(input);
  if (!tokenized.ok) {
    return tokenized;
  }
  return evaluateTokens(tokenized.tokens);
}

/**
 * Converts a finite value into its percentage equivalent (value / 100).
 */
export function computePercentage(value: number): EvaluationResult {
  if (!Number.isFinite(value)) {
    return { ok: false, error: createCalculatorError('OVERFLOW') };
  }

  const result = value / 100;
  if (!Number.isFinite(result)) {
    return { ok: false, error: createCalculatorError('OVERFLOW') };
  }

  return { ok: true, value: normalizePrecision(result) };
}
