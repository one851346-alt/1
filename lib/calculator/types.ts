export type BinaryOperator = '+' | '-' | '*' | '/';

export type Digit = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9';

export interface NumberToken {
  readonly type: 'number';
  readonly value: number;
  readonly raw: string;
}

export interface OperatorToken {
  readonly type: 'operator';
  readonly value: BinaryOperator;
}

export type CalculatorToken = NumberToken | OperatorToken;

export type CalculatorErrorCode =
  | 'DIVISION_BY_ZERO'
  | 'INVALID_EXPRESSION'
  | 'OVERFLOW'
  | 'INPUT_LIMIT_EXCEEDED';

export interface CalculatorError {
  readonly code: CalculatorErrorCode;
  readonly message: string;
}

export type EvaluationResult =
  | { readonly ok: true; readonly value: number }
  | { readonly ok: false; readonly error: CalculatorError };

export interface CalculatorState {
  readonly tokens: readonly CalculatorToken[];
  readonly currentInput: string;
  readonly hasCurrentInput: boolean;
  readonly justEvaluated: boolean;
  readonly lastExpression: string | null;
  readonly error: CalculatorError | null;
  readonly announcement: string;
}

export type CalculatorAction =
  | { readonly type: 'INPUT_DIGIT'; readonly digit: Digit }
  | { readonly type: 'INPUT_DECIMAL' }
  | { readonly type: 'INPUT_OPERATOR'; readonly operator: BinaryOperator }
  | { readonly type: 'EVALUATE' }
  | { readonly type: 'CLEAR' }
  | { readonly type: 'BACKSPACE' }
  | { readonly type: 'TOGGLE_SIGN' }
  | { readonly type: 'PERCENTAGE' };
