import type { BinaryOperator, CalculatorAction } from '@/lib/calculator';

export type KeypadButtonVariant = 'digit' | 'utility' | 'operator' | 'equals';

export interface KeypadKeyConfig {
  readonly id: string;
  readonly display: string;
  readonly ariaLabel?: string;
  readonly variant: KeypadButtonVariant;
  readonly action: CalculatorAction;
  readonly operator?: BinaryOperator;
  readonly isBackspaceIcon?: boolean;
}

/**
 * Static 5x4 keypad definition arranged for intuitive touch ergonomics and logical keyboard tab order.
 */
export const KEYPAD_KEYS: readonly KeypadKeyConfig[] = [
  {
    id: 'clear',
    display: 'AC',
    ariaLabel: 'All clear',
    variant: 'utility',
    action: { type: 'CLEAR' },
  },
  {
    id: 'backspace',
    display: '⌫',
    ariaLabel: 'Backspace',
    variant: 'utility',
    action: { type: 'BACKSPACE' },
    isBackspaceIcon: true,
  },
  {
    id: 'percentage',
    display: '%',
    ariaLabel: 'Percentage',
    variant: 'utility',
    action: { type: 'PERCENTAGE' },
  },
  {
    id: 'divide',
    display: '÷',
    ariaLabel: 'Divide',
    variant: 'operator',
    action: { type: 'INPUT_OPERATOR', operator: '/' },
    operator: '/',
  },
  {
    id: 'digit-7',
    display: '7',
    variant: 'digit',
    action: { type: 'INPUT_DIGIT', digit: '7' },
  },
  {
    id: 'digit-8',
    display: '8',
    variant: 'digit',
    action: { type: 'INPUT_DIGIT', digit: '8' },
  },
  {
    id: 'digit-9',
    display: '9',
    variant: 'digit',
    action: { type: 'INPUT_DIGIT', digit: '9' },
  },
  {
    id: 'multiply',
    display: '×',
    ariaLabel: 'Multiply',
    variant: 'operator',
    action: { type: 'INPUT_OPERATOR', operator: '*' },
    operator: '*',
  },
  {
    id: 'digit-4',
    display: '4',
    variant: 'digit',
    action: { type: 'INPUT_DIGIT', digit: '4' },
  },
  {
    id: 'digit-5',
    display: '5',
    variant: 'digit',
    action: { type: 'INPUT_DIGIT', digit: '5' },
  },
  {
    id: 'digit-6',
    display: '6',
    variant: 'digit',
    action: { type: 'INPUT_DIGIT', digit: '6' },
  },
  {
    id: 'subtract',
    display: '−',
    ariaLabel: 'Subtract',
    variant: 'operator',
    action: { type: 'INPUT_OPERATOR', operator: '-' },
    operator: '-',
  },
  {
    id: 'digit-1',
    display: '1',
    variant: 'digit',
    action: { type: 'INPUT_DIGIT', digit: '1' },
  },
  {
    id: 'digit-2',
    display: '2',
    variant: 'digit',
    action: { type: 'INPUT_DIGIT', digit: '2' },
  },
  {
    id: 'digit-3',
    display: '3',
    variant: 'digit',
    action: { type: 'INPUT_DIGIT', digit: '3' },
  },
  {
    id: 'add',
    display: '+',
    ariaLabel: 'Add',
    variant: 'operator',
    action: { type: 'INPUT_OPERATOR', operator: '+' },
    operator: '+',
  },
  {
    id: 'toggle-sign',
    display: '+/−',
    ariaLabel: 'Toggle positive or negative sign',
    variant: 'utility',
    action: { type: 'TOGGLE_SIGN' },
  },
  {
    id: 'digit-0',
    display: '0',
    variant: 'digit',
    action: { type: 'INPUT_DIGIT', digit: '0' },
  },
  {
    id: 'decimal',
    display: '.',
    ariaLabel: 'Decimal point',
    variant: 'digit',
    action: { type: 'INPUT_DECIMAL' },
  },
  {
    id: 'equals',
    display: '=',
    ariaLabel: 'Equals',
    variant: 'equals',
    action: { type: 'EVALUATE' },
  },
];
