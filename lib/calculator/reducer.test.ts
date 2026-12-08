import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculatorReducer,
  initialCalculatorState,
  mapKeyboardEventToAction,
  MAX_INPUT_DIGITS,
  type CalculatorAction,
  type CalculatorState,
} from './index';

function runActions(
  actions: readonly CalculatorAction[],
  startState: CalculatorState = initialCalculatorState,
): CalculatorState {
  return actions.reduce(calculatorReducer, startState);
}

function runKeySequence(keys: readonly string[]): CalculatorState {
  let state = initialCalculatorState;
  for (const key of keys) {
    const mapped = mapKeyboardEventToAction({
      key,
      ctrlKey: false,
      metaKey: false,
      altKey: false,
    });
    if (mapped !== null) {
      state = calculatorReducer(state, mapped.action);
    }
  }
  return state;
}

test('initial state starts cleanly at zero without errors', () => {
  assert.equal(initialCalculatorState.currentInput, '0');
  assert.equal(initialCalculatorState.tokens.length, 0);
  assert.equal(initialCalculatorState.error, null);
  assert.equal(initialCalculatorState.justEvaluated, false);
});

test('basic addition, subtraction, multiplication, and division workflows', () => {
  assert.equal(runKeySequence(['2', '+', '3', '=']).currentInput, '5');
  assert.equal(runKeySequence(['9', '-', '4', '=']).currentInput, '5');
  assert.equal(runKeySequence(['6', '*', '7', '=']).currentInput, '42');
  assert.equal(runKeySequence(['2', '0', '/', '5', '=']).currentInput, '4');
});

test('chained calculations honor mathematical operator precedence', () => {
  const evaluated = runKeySequence(['2', '+', '3', '*', '4', 'Enter']);
  assert.equal(evaluated.currentInput, '14');
  assert.equal(evaluated.lastExpression, '2 + 3 × 4 =');
  assert.equal(evaluated.announcement, '2 plus 3 times 4 equals 14');

  // Continue chaining directly from the previous result.
  const chained = runActions(
    [
      { type: 'INPUT_OPERATOR', operator: '+' },
      { type: 'INPUT_DIGIT', digit: '6' },
      { type: 'EVALUATE' },
    ],
    evaluated,
  );
  assert.equal(chained.currentInput, '20');
  assert.equal(chained.lastExpression, '14 + 6 =');
});

test('decimal input prevents duplicate decimals and evaluates accurately', () => {
  const result = runKeySequence(['2', '.', '5', '.', '0', '*', '2', '=']);
  assert.equal(result.currentInput, '5');

  // No-op decimal input preserves referential equality to avoid wasted renders.
  const withDecimal = runKeySequence(['1', '.']);
  const duplicateDecimal = calculatorReducer(withDecimal, { type: 'INPUT_DECIMAL' });
  assert.strictEqual(duplicateDecimal, withDecimal);
});

test('consecutive operator presses replace the pending operator cleanly', () => {
  const result = runKeySequence(['5', '+', '-', '*', '4', '=']);
  assert.equal(result.currentInput, '20');
  assert.equal(result.lastExpression, '5 × 4 =');
});

test('percentage conversion works standalone and inside expressions', () => {
  const standalone = runKeySequence(['5', '0', '%']);
  assert.equal(standalone.currentInput, '0.5');

  const inExpr = runKeySequence(['2', '+', '5', '0', '%', '=']);
  assert.equal(inExpr.currentInput, '2.5');
});

test('sign switching works for positive, negative, and chained operands', () => {
  const negated = runKeySequence(['8', 'n', '+', '3', '=']);
  assert.equal(negated.currentInput, '-5');

  const doubleToggled = runKeySequence(['9', 'F9', 'F9']);
  assert.equal(doubleToggled.currentInput, '9');

  const afterOperator = runKeySequence(['1', '0', '*', 'n', '2', '=']);
  assert.equal(afterOperator.currentInput, '-20');
});

test('backspace removes digits, prevents stray minus, and undoes trailing operator', () => {
  const edited = runKeySequence(['1', '2', '3', '4', 'Backspace']);
  assert.equal(edited.currentInput, '123');

  const clearedToZero = runKeySequence(['5', 'n', 'Backspace']);
  assert.equal(clearedToZero.currentInput, '0');

  const undoOperator = runKeySequence(['7', '+', 'Backspace', '2', '=']);
  assert.equal(undoOperator.currentInput, '72');
});

test('clear restores initial calculator state and emits announcement', () => {
  const dirty = runKeySequence(['9', '*', '8', '+', '4']);
  const cleared = calculatorReducer(dirty, { type: 'CLEAR' });
  assert.equal(cleared.currentInput, '0');
  assert.equal(cleared.tokens.length, 0);
  assert.equal(cleared.error, null);
  assert.equal(cleared.lastExpression, null);
  assert.equal(cleared.announcement, 'Calculator cleared');
});

test('division by zero produces a controlled error and recovers seamlessly', () => {
  const errored = runKeySequence(['1', '0', '/', '0', '=']);
  assert.notEqual(errored.error, null);
  assert.equal(errored.error?.code, 'DIVISION_BY_ZERO');
  assert.equal(errored.error?.message, 'Cannot divide by zero');

  // Recover directly by typing a new valid calculation without refreshing.
  const recovered = runActions(
    [
      { type: 'INPUT_DIGIT', digit: '8' },
      { type: 'INPUT_OPERATOR', operator: '+' },
      { type: 'INPUT_DIGIT', digit: '2' },
      { type: 'EVALUATE' },
    ],
    errored,
  );
  assert.equal(recovered.error, null);
  assert.equal(recovered.currentInput, '10');
});

test('incomplete expression triggers controlled recoverable error', () => {
  const incomplete = runKeySequence(['5', '+', '=']);
  assert.equal(incomplete.error?.code, 'INVALID_EXPRESSION');
  assert.equal(incomplete.error?.message, 'Incomplete expression');

  const recovered = calculatorReducer(incomplete, { type: 'CLEAR' });
  assert.equal(recovered.error, null);
  assert.equal(recovered.currentInput, '0');
});

test('input digit length ceiling is strictly enforced', () => {
  let state = initialCalculatorState;
  for (let i = 0; i < MAX_INPUT_DIGITS + 5; i += 1) {
    state = calculatorReducer(state, { type: 'INPUT_DIGIT', digit: '9' });
  }
  assert.equal(state.currentInput.length, MAX_INPUT_DIGITS);
});

test('keyboard mapper preserves browser shortcuts and focused button Enter behavior', () => {
  assert.equal(
    mapKeyboardEventToAction({ key: 'c', ctrlKey: true, metaKey: false, altKey: false }),
    null,
  );
  assert.equal(
    mapKeyboardEventToAction({ key: 'r', ctrlKey: false, metaKey: true, altKey: false }),
    null,
  );
  assert.equal(
    mapKeyboardEventToAction({ key: '1', ctrlKey: false, metaKey: false, altKey: true }),
    null,
  );
  assert.equal(
    mapKeyboardEventToAction({
      key: '5',
      ctrlKey: false,
      metaKey: false,
      altKey: false,
      targetTagName: 'INPUT',
    }),
    null,
  );
  assert.equal(
    mapKeyboardEventToAction({
      key: '5',
      ctrlKey: false,
      metaKey: false,
      altKey: false,
      isContentEditable: true,
    }),
    null,
  );
  assert.equal(
    mapKeyboardEventToAction({
      key: 'Enter',
      ctrlKey: false,
      metaKey: false,
      altKey: false,
      targetTagName: 'BUTTON',
    }),
    null,
  );
  assert.equal(
    mapKeyboardEventToAction({
      key: 'Tab',
      ctrlKey: false,
      metaKey: false,
      altKey: false,
    }),
    null,
  );
  assert.deepEqual(
    mapKeyboardEventToAction({
      key: '/',
      ctrlKey: false,
      metaKey: false,
      altKey: false,
    }),
    { action: { type: 'INPUT_OPERATOR', operator: '/' }, preventDefault: true },
  );
  assert.deepEqual(
    mapKeyboardEventToAction({
      key: 'Delete',
      ctrlKey: false,
      metaKey: false,
      altKey: false,
    }),
    { action: { type: 'CLEAR' }, preventDefault: false },
  );
});

test('post-evaluation actions, no-ops, and error recovery branches behave predictably', () => {
  // Standalone evaluation normalizes trailing decimal and is idempotent on repeat '='.
  const trailingDecimal = runKeySequence(['5', '.', '=']);
  assert.equal(trailingDecimal.currentInput, '5');
  assert.equal(trailingDecimal.justEvaluated, true);
  assert.strictEqual(calculatorReducer(trailingDecimal, { type: 'EVALUATE' }), trailingDecimal);

  // Post-evaluation sign toggle and percentage work directly on the result.
  const toggledAfterEval = calculatorReducer(trailingDecimal, { type: 'TOGGLE_SIGN' });
  assert.equal(toggledAfterEval.currentInput, '-5');
  assert.equal(toggledAfterEval.justEvaluated, false);

  const percentAfterEval = calculatorReducer(
    runKeySequence(['2', '5', '+', '2', '5', '=']),
    { type: 'PERCENTAGE' },
  );
  assert.equal(percentAfterEval.currentInput, '0.5');

  // Post-evaluation decimal starts fresh with '0.'.
  const decimalAfterEval = calculatorReducer(trailingDecimal, { type: 'INPUT_DECIMAL' });
  assert.equal(decimalAfterEval.currentInput, '0.');

  // Post-evaluation backspace resets cleanly.
  const backspaceAfterEval = calculatorReducer(trailingDecimal, { type: 'BACKSPACE' });
  assert.equal(backspaceAfterEval.currentInput, '0');
  assert.equal(backspaceAfterEval.announcement, 'Calculator cleared');

  // Decimal immediately after operator begins '0.'.
  const decimalAfterOp = runKeySequence(['2', '+', '.', '5', '=']);
  assert.equal(decimalAfterOp.currentInput, '2.5');

  // Pressing same operator twice is a no-op (referential equality).
  const afterPlus = runKeySequence(['4', '+']);
  assert.strictEqual(
    calculatorReducer(afterPlus, { type: 'INPUT_OPERATOR', operator: '+' }),
    afterPlus,
  );

  // Percentage immediately after operator is a no-op.
  assert.strictEqual(calculatorReducer(afterPlus, { type: 'PERCENTAGE' }), afterPlus);

  // Leading zero duplicate press is a no-op.
  const zeroState = runKeySequence(['0']);
  assert.strictEqual(
    calculatorReducer(zeroState, { type: 'INPUT_DIGIT', digit: '0' }),
    zeroState,
  );

  // Sign toggle on zero stays zero.
  assert.strictEqual(calculatorReducer(initialCalculatorState, { type: 'TOGGLE_SIGN' }), initialCalculatorState);

  // Typing a digit on '-0' replaces leading zero while preserving minus sign.
  const negDigit = runKeySequence(['5', '+', 'n', '0', '3', '=']);
  assert.equal(negDigit.currentInput, '2');

  // Error state ignores operators, equals, percentage, and sign toggle without crashing,
  // and recovers via decimal or backspace as well as digit/clear.
  const errState = runKeySequence(['8', '/', '0', '=']);
  assert.strictEqual(calculatorReducer(errState, { type: 'INPUT_OPERATOR', operator: '+' }), errState);
  assert.strictEqual(calculatorReducer(errState, { type: 'EVALUATE' }), errState);
  assert.strictEqual(calculatorReducer(errState, { type: 'PERCENTAGE' }), errState);
  assert.strictEqual(calculatorReducer(errState, { type: 'TOGGLE_SIGN' }), errState);

  const recoveredViaDecimal = calculatorReducer(errState, { type: 'INPUT_DECIMAL' });
  assert.equal(recoveredViaDecimal.error, null);
  assert.equal(recoveredViaDecimal.currentInput, '0.');

  const recoveredViaBackspace = calculatorReducer(errState, { type: 'BACKSPACE' });
  assert.equal(recoveredViaBackspace.error, null);
  assert.equal(recoveredViaBackspace.currentInput, '0');
});

test('scientific notation output and expression token limits are handled safely in reducer', () => {
  // Produce scientific notation result (1e+12) and test digit/decimal/backspace handling on it.
  const largeState = runKeySequence([
    '1', '0', '0', '0', '0', '0', '0',
    '*',
    '1', '0', '0', '0', '0', '0', '0',
    '=',
  ]);
  assert.equal(largeState.currentInput, '1e+12');

  const toggledLarge = calculatorReducer(largeState, { type: 'TOGGLE_SIGN' });
  assert.equal(toggledLarge.currentInput, '-1e+12');
  // Appending decimal on scientific notation is safely ignored.
  assert.strictEqual(calculatorReducer(toggledLarge, { type: 'INPUT_DECIMAL' }), toggledLarge);
  // Typing a digit replaces scientific notation cleanly.
  const replacedSci = calculatorReducer(toggledLarge, { type: 'INPUT_DIGIT', digit: '7' });
  assert.equal(replacedSci.currentInput, '7');
  // Backspace on scientific notation resets current input to '0'.
  const backspacedSci = calculatorReducer(toggledLarge, { type: 'BACKSPACE' });
  assert.equal(backspacedSci.currentInput, '0');

  // Exceeding MAX_EXPRESSION_TOKENS produces a controlled INPUT_LIMIT_EXCEEDED error.
  let chainState = initialCalculatorState;
  for (let i = 0; i < 35; i += 1) {
    chainState = calculatorReducer(chainState, { type: 'INPUT_DIGIT', digit: '1' });
    chainState = calculatorReducer(chainState, { type: 'INPUT_OPERATOR', operator: '+' });
    if (chainState.error !== null) {
      break;
    }
  }
  assert.equal(chainState.error?.code, 'INPUT_LIMIT_EXCEEDED');

  // Typing a digit after hitting the token limit recovers cleanly.
  const recoveredLimit = calculatorReducer(chainState, { type: 'INPUT_DIGIT', digit: '4' });
  assert.equal(recoveredLimit.error, null);
  assert.equal(recoveredLimit.currentInput, '4');
});
