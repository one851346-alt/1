# SmartCalc — Project Requirements

## Problem Statement

Build a simple calculator that enables users to perform basic mathematical calculations quickly, accurately, and easily.

## Functional Requirements

| Capability | Behavior |
|---|---|
| Addition (`+`) | Accurate sum of integers, decimals, and negative values. |
| Subtraction (`−`) | Accurate difference including negative results. |
| Multiplication (`×`) | Accurate product of integers, decimals, and negative values. |
| Division (`÷`) | Accurate quotient; division by zero yields a controlled, recoverable error (`Cannot divide by zero`). |
| Decimal input (`.`) | Prevents duplicate decimal points in a single operand; inserts leading `0.` when starting a fresh operand. |
| Percentage (`%`) | Converts the currently entered operand to `value / 100`. |
| Sign switching (`+/−`) | Negates the active operand, evaluated result, or initiates a negative operand after an operator. |
| Clear (`AC`) | Restores initial state (`0`, empty expression, cleared error) and announces `"Calculator cleared"`. |
| Backspace (`⌫`) | Removes the last digit, clears a stray minus sign to `0`, or removes a trailing operator to restore the preceding operand. |
| Equals (`=`) | Evaluates the full expression using operator precedence (`×`/`÷` before `+`/`−`, left-to-right). |
| Chained calculations | Allows multi-term expressions and continuing directly from an evaluated result by pressing an operator. |
| Error recovery | Any digit, decimal, Backspace, or AC press clears an active error without refreshing the page. |

## Explicit Scope Boundaries

SmartCalc intentionally omits scientific functions, graphing, user accounts, authentication, cloud persistence, analytics, local storage, cookies, and AI chat integrations.

## Mathematical Precision & Formatting Rules

- **Numeric validation**: All operands and intermediate/final results are checked with `Number.isFinite()`. `NaN` and `Infinity` are never displayed as valid results.
- **Floating-point normalization**: Safe integers (`Number.isInteger(v) && |v| <= Number.MAX_SAFE_INTEGER`) remain exact. Non-integer results are normalized to 12 significant digits (`Number(v.toPrecision(12))`) to eliminate binary artifacts such as `0.1 + 0.2 = 0.30000000000000004`, and `-0` is normalized to `0`.
- **Scientific notation**: Magnitudes `>= 1e12` or `0 < |v| < 1e-7` format in trimmed exponential notation (up to 6 fractional digits with trailing zeros stripped).
- **Input limits**: Operands are capped at `16` digits (`MAX_INPUT_DIGITS`); expressions are capped at `63` tokens (`MAX_EXPRESSION_TOKENS`) and `256` raw characters (`MAX_RAW_EXPRESSION_LENGTH`).

## Non-Functional Requirements

- **Accessibility**: WCAG 2.2 AA contrast, semantic HTML, logical Tab order, visible `focus-visible` outlines, `>= 44 × 44px` touch targets, responsive down to `320px` and `200%` zoom, and `prefers-reduced-motion` support.
- **Security**: No `eval()`, no `Function()`, no `dangerouslySetInnerHTML`, no external calculation requests, no storage of user input.
- **Efficiency**: Static prerendering for `/`, minimal client JavaScript, zero external font or API requests, referentially stable no-op state transitions.
