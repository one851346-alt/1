import { MAX_EXPRESSION_TOKENS, MAX_INPUT_DIGITS } from './constants';
import {
  computePercentage,
  createCalculatorError,
  evaluateTokens,
  parseNumericOperand,
} from './engine';
import {
  formatNumberToRaw,
  formatTokensForDisplay,
  formatTokensForSpeech,
} from './formatter';
import type {
  BinaryOperator,
  CalculatorAction,
  CalculatorState,
  CalculatorToken,
  Digit,
  NumberToken,
} from './types';

export const initialCalculatorState: CalculatorState = {
  tokens: [],
  currentInput: '0',
  hasCurrentInput: false,
  justEvaluated: false,
  lastExpression: null,
  error: null,
  announcement: '',
};

function countDigits(raw: string): number {
  let count = 0;
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (ch >= '0' && ch <= '9') {
      count += 1;
    }
  }
  return count;
}

function buildNumberToken(raw: string): NumberToken | null {
  const parsed = parseNumericOperand(raw);
  if (parsed === null) {
    return null;
  }

  return {
    type: 'number',
    value: parsed,
    raw: formatNumberToRaw(parsed),
  };
}

function handleDigitInput(state: CalculatorState, digit: Digit): CalculatorState {
  // Recover from error or start fresh after an evaluation.
  if (state.error !== null || state.justEvaluated) {
    return {
      ...initialCalculatorState,
      currentInput: digit,
      hasCurrentInput: true,
    };
  }

  if (!state.hasCurrentInput) {
    return {
      ...state,
      currentInput: digit,
      hasCurrentInput: true,
      announcement: '',
    };
  }

  if (state.currentInput === '0') {
    if (digit === '0') {
      return state;
    }
    return {
      ...state,
      currentInput: digit,
      announcement: '',
    };
  }

  if (state.currentInput === '-0') {
    if (digit === '0') {
      return state;
    }
    return {
      ...state,
      currentInput: `-${digit}`,
      announcement: '',
    };
  }

  // Scientific notation output cannot have raw digits appended.
  if (state.currentInput.includes('e') || state.currentInput.includes('E')) {
    return {
      ...initialCalculatorState,
      tokens: state.tokens,
      currentInput: digit,
      hasCurrentInput: true,
    };
  }

  if (countDigits(state.currentInput) >= MAX_INPUT_DIGITS) {
    return state;
  }

  return {
    ...state,
    currentInput: `${state.currentInput}${digit}`,
    announcement: '',
  };
}

function handleDecimalInput(state: CalculatorState): CalculatorState {
  if (state.error !== null || state.justEvaluated) {
    return {
      ...initialCalculatorState,
      currentInput: '0.',
      hasCurrentInput: true,
    };
  }

  if (!state.hasCurrentInput) {
    return {
      ...state,
      currentInput: '0.',
      hasCurrentInput: true,
      announcement: '',
    };
  }

  if (
    state.currentInput.includes('.') ||
    state.currentInput.includes('e') ||
    state.currentInput.includes('E')
  ) {
    return state;
  }

  return {
    ...state,
    currentInput: `${state.currentInput}.`,
    announcement: '',
  };
}

function handleOperatorInput(
  state: CalculatorState,
  operator: BinaryOperator,
): CalculatorState {
  if (state.error !== null) {
    return state;
  }

  // Chain directly from an evaluated result.
  if (state.justEvaluated) {
    const resultToken = buildNumberToken(state.currentInput);
    if (resultToken === null) {
      return {
        ...initialCalculatorState,
        error: createCalculatorError('INVALID_EXPRESSION'),
        announcement: 'Error: Invalid expression',
      };
    }

    return {
      tokens: [resultToken, { type: 'operator', value: operator }],
      currentInput: resultToken.raw,
      hasCurrentInput: false,
      justEvaluated: false,
      lastExpression: null,
      error: null,
      announcement: '',
    };
  }

  // Consecutive operator press replaces the pending operator cleanly.
  if (!state.hasCurrentInput && state.tokens.length > 0) {
    const lastToken = state.tokens[state.tokens.length - 1];
    if (lastToken.type === 'operator') {
      if (lastToken.value === operator) {
        return state;
      }
      const nextTokens = [
        ...state.tokens.slice(0, -1),
        { type: 'operator' as const, value: operator },
      ];
      return {
        ...state,
        tokens: nextTokens,
        announcement: '',
      };
    }
  }

  // Enforce expression token ceiling before pushing number + operator.
  if (state.tokens.length + 2 > MAX_EXPRESSION_TOKENS) {
    const limitError = createCalculatorError('INPUT_LIMIT_EXCEEDED');
    return {
      ...state,
      error: limitError,
      announcement: `Error: ${limitError.message}`,
    };
  }

  const numberToken = buildNumberToken(state.currentInput);
  if (numberToken === null) {
    const invalidError = createCalculatorError('INVALID_EXPRESSION');
    return {
      ...state,
      error: invalidError,
      announcement: `Error: ${invalidError.message}`,
    };
  }

  return {
    tokens: [...state.tokens, numberToken, { type: 'operator', value: operator }],
    currentInput: numberToken.raw,
    hasCurrentInput: false,
    justEvaluated: false,
    lastExpression: null,
    error: null,
    announcement: '',
  };
}

function handleToggleSign(state: CalculatorState): CalculatorState {
  if (state.error !== null) {
    return state;
  }

  if (state.justEvaluated) {
    if (state.currentInput === '0') {
      return state;
    }
    const negated = state.currentInput.startsWith('-')
      ? state.currentInput.slice(1)
      : `-${state.currentInput}`;
    return {
      ...initialCalculatorState,
      currentInput: negated,
      hasCurrentInput: true,
      announcement: `Sign toggled to ${negated}`,
    };
  }

  // Pressing sign toggle immediately after an operator prepares a negative operand.
  if (!state.hasCurrentInput && state.tokens.length > 0) {
    return {
      ...state,
      currentInput: '-0',
      hasCurrentInput: true,
      announcement: 'Negative sign entered',
    };
  }

  if (state.currentInput === '0') {
    return state;
  }

  const nextInput = state.currentInput.startsWith('-')
    ? state.currentInput.slice(1)
    : `-${state.currentInput}`;

  return {
    ...state,
    currentInput: nextInput,
    hasCurrentInput: true,
    announcement: `Sign toggled to ${nextInput}`,
  };
}

function handlePercentage(state: CalculatorState): CalculatorState {
  if (state.error !== null) {
    return state;
  }

  // Ignore % immediately after an operator before a new operand is entered.
  if (!state.hasCurrentInput && state.tokens.length > 0 && !state.justEvaluated) {
    return state;
  }

  const parsed = parseNumericOperand(state.currentInput);
  if (parsed === null) {
    const invalidError = createCalculatorError('INVALID_EXPRESSION');
    return {
      ...state,
      error: invalidError,
      announcement: `Error: ${invalidError.message}`,
    };
  }

  const result = computePercentage(parsed);
  if (!result.ok) {
    return {
      ...state,
      error: result.error,
      announcement: `Error: ${result.error.message}`,
    };
  }

  const rawResult = formatNumberToRaw(result.value);

  if (state.justEvaluated) {
    return {
      ...initialCalculatorState,
      currentInput: rawResult,
      hasCurrentInput: true,
      announcement: `Percentage result ${rawResult}`,
    };
  }

  return {
    ...state,
    currentInput: rawResult,
    hasCurrentInput: true,
    announcement: `Percentage value ${rawResult}`,
  };
}

function handleBackspace(state: CalculatorState): CalculatorState {
  if (state.error !== null || state.justEvaluated) {
    return {
      ...initialCalculatorState,
      announcement: 'Calculator cleared',
    };
  }

  if (state.hasCurrentInput) {
    if (state.currentInput.includes('e') || state.currentInput.includes('E')) {
      return {
        ...state,
        currentInput: '0',
        hasCurrentInput: false,
        announcement: '',
      };
    }

    const sliced = state.currentInput.slice(0, -1);
    if (sliced === '' || sliced === '-' || sliced === '-0') {
      return {
        ...state,
        currentInput: '0',
        hasCurrentInput: false,
        announcement: '',
      };
    }

    return {
      ...state,
      currentInput: sliced,
      hasCurrentInput: true,
      announcement: '',
    };
  }

  // If user pressed an operator and immediately hits Backspace, undo the operator.
  if (state.tokens.length >= 2) {
    const previousNumberToken = state.tokens[state.tokens.length - 2];
    const remainingTokens = state.tokens.slice(0, -2);
    if (previousNumberToken.type === 'number') {
      return {
        ...state,
        tokens: remainingTokens,
        currentInput: previousNumberToken.raw,
        hasCurrentInput: true,
        announcement: '',
      };
    }
  }

  return state;
}

function handleEvaluate(state: CalculatorState): CalculatorState {
  if (state.error !== null) {
    return state;
  }

  // Standalone number evaluation (e.g., normalizing "5." -> "5").
  if (state.tokens.length === 0) {
    if (state.justEvaluated) {
      return state;
    }

    const singleToken = buildNumberToken(state.currentInput);
    if (singleToken === null) {
      const invalidError = createCalculatorError('INVALID_EXPRESSION');
      return {
        ...state,
        error: invalidError,
        announcement: `Error: ${invalidError.message}`,
      };
    }

    return {
      tokens: [],
      currentInput: singleToken.raw,
      hasCurrentInput: false,
      justEvaluated: true,
      lastExpression: null,
      error: null,
      announcement: `Result ${singleToken.raw}`,
    };
  }

  // Incomplete expression (dangling operator without a right-hand operand).
  if (!state.hasCurrentInput) {
    const incompleteError = createCalculatorError(
      'INVALID_EXPRESSION',
      'Incomplete expression',
    );
    return {
      ...state,
      lastExpression: formatTokensForDisplay(state.tokens),
      error: incompleteError,
      announcement: `Error: ${incompleteError.message}`,
    };
  }

  const finalNumberToken = buildNumberToken(state.currentInput);
  if (finalNumberToken === null) {
    const invalidError = createCalculatorError('INVALID_EXPRESSION');
    return {
      ...state,
      error: invalidError,
      announcement: `Error: ${invalidError.message}`,
    };
  }

  const fullTokens: readonly CalculatorToken[] = [...state.tokens, finalNumberToken];
  const displayExpression = `${formatTokensForDisplay(fullTokens)} =`;
  const evaluation = evaluateTokens(fullTokens);

  if (!evaluation.ok) {
    return {
      tokens: [],
      currentInput: '0',
      hasCurrentInput: false,
      justEvaluated: false,
      lastExpression: displayExpression,
      error: evaluation.error,
      announcement: `Error: ${evaluation.error.message}`,
    };
  }

  const rawResult = formatNumberToRaw(evaluation.value);
  const spokenExpression = formatTokensForSpeech(fullTokens);

  return {
    tokens: [],
    currentInput: rawResult,
    hasCurrentInput: false,
    justEvaluated: true,
    lastExpression: displayExpression,
    error: null,
    announcement: `${spokenExpression} equals ${rawResult}`,
  };
}

export function calculatorReducer(
  state: CalculatorState,
  action: CalculatorAction,
): CalculatorState {
  switch (action.type) {
    case 'INPUT_DIGIT':
      return handleDigitInput(state, action.digit);
    case 'INPUT_DECIMAL':
      return handleDecimalInput(state);
    case 'INPUT_OPERATOR':
      return handleOperatorInput(state, action.operator);
    case 'TOGGLE_SIGN':
      return handleToggleSign(state);
    case 'PERCENTAGE':
      return handlePercentage(state);
    case 'BACKSPACE':
      return handleBackspace(state);
    case 'EVALUATE':
      return handleEvaluate(state);
    case 'CLEAR':
      return {
        ...initialCalculatorState,
        announcement: 'Calculator cleared',
      };
  }
}
