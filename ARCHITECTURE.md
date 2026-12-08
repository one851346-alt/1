# SmartCalc — Architecture

## Design Principles

1. **Pure Calculation Core**: All parsing, validation, arithmetic, number formatting, state transitions, and keyboard mapping live in `lib/calculator/` with zero React or DOM dependencies.
2. **Minimal Client Footprint**: `app/layout.tsx`, `app/page.tsx`, and `components/calculator/KeyboardGuide.tsx` are React Server Components. Only the interactive calculator surface (`components/calculator/Calculator.tsx` and its leaf display/keypad components) hydrates on the client.
3. **Single Source of Truth**: Calculator state is managed locally via React `useReducer` using a non-conflicting `CalculatorState` model and a discriminated union of `CalculatorAction` values.

## Directory Structure

```text
app/
  globals.css                          Tailwind v4 entry + prefers-reduced-motion rule
  layout.tsx                           Root layout, synced metadata & viewport
  page.tsx                             Server Component home page assembling Calculator + KeyboardGuide
components/
  calculator/
    Calculator.tsx                     Client container: useReducer + single window keydown listener
    CalculatorDisplay.tsx              Display panel: expression line, tabular <output>, alert error, sr-only live region
    CalculatorKeypad.tsx               4x5 CSS Grid rendering static KEYPAD_KEYS
    CalculatorButton.tsx               Semantic <button> with WCAG AA styling and >= 44x44px hitbox
    KeyboardGuide.tsx                  Server Component definition list of keyboard shortcuts
    keypad-config.ts                   Static typed 20-key layout definition
lib/
  utils.ts                             Tailwind class merge helper (cn)
  calculator/
    types.ts                           Discriminated unions & strict TypeScript interfaces
    constants.ts                       Limits, symbols, accessible labels, error messages
    engine.ts                          Zero-eval lexer, validator, two-pass precedence evaluator
    formatter.ts                       Thousands grouping, scientific thresholds, spoken expression formatting
    reducer.ts                         Pure calculator state machine with referentially stable no-ops
    keyboard.ts                        Pure KeyboardEvent -> CalculatorAction mapper
    index.ts                           Public barrel exports
    engine.test.ts                     Unit tests for arithmetic, precedence, precision, validation
    formatter.test.ts                  Unit tests for visual and speech formatting
    reducer.test.ts                    State-transition & keyboard-reducer integration tests
    security.test.ts                   Static source scan + payload rejection tests
```

## State Model (`CalculatorState`)

- `tokens`: Committed alternating sequence of `NumberToken` and `OperatorToken`.
- `currentInput`: Canonical raw string for the active operand or evaluated result.
- `hasCurrentInput`: Indicates whether the user is actively editing `currentInput` (enabling clean consecutive operator replacement when `false`).
- `justEvaluated`: True immediately after a successful `=`; next digit starts a fresh calculation, next operator chains from the result.
- `lastExpression`: Formatted completed expression (`2 + 3 × 4 =`) displayed above the result or error.
- `error`: Structured `{ code, message }` or `null`.
- `announcement`: Concise screen-reader text populated only for completed results, sign/percentage transforms, clears, and errors.

## Evaluation Algorithm

`evaluateTokens(tokens)` validates strict `number (operator number)*` structure and token limits, then runs a deterministic two-pass evaluation:

1. **Pass 1 (High precedence)**: Resolves `*` and `/` left-to-right, explicitly checking `right === 0` (`DIVISION_BY_ZERO`) and `Number.isFinite` (`OVERFLOW`).
2. **Pass 2 (Low precedence)**: Resolves remaining `+` and `-` left-to-right with `Number.isFinite` validation and `normalizePrecision`.

## Efficiency Characteristics

- **Static prerendering**: `/` is statically prerendered (`○ /`) at build time.
- **Measured bundle size**: Route `/` is `14.6 kB` (`117 kB` total First Load JS including `102 kB` shared Next.js/React runtime).
- **Zero external assets**: Uses system sans-serif and monospace stacks with `tabular-nums`, avoiding third-party font requests.
- **Single event listener**: One `window` `keydown` listener mounted once (`useEffect(..., [])`) because React guarantees `dispatch` identity stability.
- **No-op referential stability**: Duplicate decimals, leading-zero repeats, duplicate operators, and ignored error-state actions return the exact previous `state` reference so React skips unnecessary re-renders.
