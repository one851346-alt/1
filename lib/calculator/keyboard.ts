import { VALID_DIGITS } from './constants';
import type { CalculatorAction, Digit } from './types';

export interface KeyboardEventLike {
  readonly key: string;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
  readonly altKey: boolean;
  readonly targetTagName?: string;
  readonly isContentEditable?: boolean;
}

export interface KeyboardMappingResult {
  readonly action: CalculatorAction;
  readonly preventDefault: boolean;
}

const IGNORED_TARGET_TAGS: ReadonlySet<string> = new Set([
  'INPUT',
  'TEXTAREA',
  'SELECT',
]);

function isDigitKey(key: string): key is Digit {
  return key.length === 1 && VALID_DIGITS.has(key);
}

/**
 * Maps a physical keyboard event into a deterministic calculator action.
 * Preserves browser shortcuts (Ctrl/Meta/Alt) and native Enter activation on focused buttons.
 */
export function mapKeyboardEventToAction(
  event: KeyboardEventLike,
): KeyboardMappingResult | null {
  if (event.ctrlKey || event.metaKey || event.altKey) {
    return null;
  }

  if (
    event.isContentEditable ||
    (event.targetTagName && IGNORED_TARGET_TAGS.has(event.targetTagName.toUpperCase()))
  ) {
    return null;
  }

  const { key } = event;

  if (isDigitKey(key)) {
    return { action: { type: 'INPUT_DIGIT', digit: key }, preventDefault: false };
  }

  switch (key) {
    case '.':
      return { action: { type: 'INPUT_DECIMAL' }, preventDefault: false };
    case '+':
      return { action: { type: 'INPUT_OPERATOR', operator: '+' }, preventDefault: false };
    case '-':
      return { action: { type: 'INPUT_OPERATOR', operator: '-' }, preventDefault: false };
    case '*':
    case 'x':
    case 'X':
      return { action: { type: 'INPUT_OPERATOR', operator: '*' }, preventDefault: false };
    case '/':
      // Prevent browser Quick Find shortcut when entering division.
      return { action: { type: 'INPUT_OPERATOR', operator: '/' }, preventDefault: true };
    case '=':
      return { action: { type: 'EVALUATE' }, preventDefault: true };
    case 'Enter':
      // Allow focused <button> elements to activate natively via Enter.
      if (event.targetTagName?.toUpperCase() === 'BUTTON') {
        return null;
      }
      return { action: { type: 'EVALUATE' }, preventDefault: true };
    case 'Backspace':
      return { action: { type: 'BACKSPACE' }, preventDefault: true };
    case 'Escape':
    case 'Delete':
    case 'c':
    case 'C':
      return { action: { type: 'CLEAR' }, preventDefault: key === 'Escape' };
    case '%':
      return { action: { type: 'PERCENTAGE' }, preventDefault: false };
    case 'F9':
    case 'n':
    case 'N':
      return { action: { type: 'TOGGLE_SIGN' }, preventDefault: key === 'F9' };
    default:
      return null;
  }
}
