# SmartCalc — Testing & Verification Report

## Test Suite Overview

SmartCalc uses Node's built-in test runner (`node:test` + `node:assert/strict`) executed via `tsx` for fast, deterministic unit, integration, and security tests, combined with real headless Chromium verification via `playwright-cli`.

## Executed Automated Tests (`node:test`)

Command executed:

```bash
npx --yes tsx --test --experimental-test-coverage \
  lib/calculator/engine.test.ts \
  lib/calculator/formatter.test.ts \
  lib/calculator/reducer.test.ts \
  lib/calculator/security.test.ts
```

### Results

- **Total tests**: 32 passed, 0 failed (duration: ~1.85s)
- **Measured coverage (Node built-in V8 coverage)**:
  - `lib/calculator/keyboard.ts`: **100.00%** lines | **93.55%** branches
  - `lib/calculator/constants.ts`: **98.25%** lines | **92.31%** branches
  - `components/calculator/keypad-config.ts`: **99.35%** lines
  - `lib/calculator/formatter.ts`: **92.93%** lines | **84.09%** branches
  - `lib/calculator/engine.ts`: **91.17%** lines | **86.51%** branches
  - `lib/calculator/reducer.ts`: **89.80%** lines | **89.57%** branches
  - Aggregate across tested modules: **94.08%** lines | **88.84%** branches

### Covered Test Categories

1. **Unit tests (`engine.test.ts`, `formatter.test.ts`)**:
   - Addition, subtraction, multiplication, division, zero arithmetic, Unicode operators (`×`, `÷`, `−`).
   - Negative numbers, decimals, large valid values, small decimals, floating-point normalization (`0.1 + 0.2 = 0.3`, `1.005 * 100 = 100.5`, `-0 -> 0`).
   - Operator precedence (`2 + 3 * 4 = 14`, `20 - 12 / 4 + 2 * 3 = 23`) and left-to-right associativity (`100 / 10 / 2 = 5`, `10 - 3 - 2 = 5`).
   - Percentage conversion, division by zero, empty/incomplete/malformed expressions, non-finite overflow, input length & token limits.
   - Thousands grouping, trailing decimal preservation during input, scientific notation thresholds, speech formatting.
2. **State & Keyboard Integration tests (`reducer.test.ts`)**:
   - Full state transitions across all 8 action types.
   - Consecutive operator replacement, duplicate decimal prevention, referential stability on no-ops, post-evaluation chaining, error recovery via digit/decimal/backspace/clear, scientific notation edge handling, token limit enforcement.
   - Physical keyboard mapping preserving `Ctrl`/`Meta`/`Alt` browser shortcuts, ignoring form/contentEditable targets, and preserving native `Enter` activation on focused `<button>` controls.
3. **Security tests (`security.test.ts`)**:
   - Static scan across `app/`, `components/`, and `lib/` verifying zero occurrences of `eval()`, `Function()`, `dangerouslySetInnerHTML`, `.innerHTML`, `document.write`, `localStorage`, `sessionStorage`, `document.cookie`, and `fetch()`.
   - Payload rejection tests (`alert(1)`, `process.exit(1)`, `constructor.constructor(...)`, `Math.pow(2, 3)`, `0x10 + 1`, `1e1000`).
   - Keypad accessibility completeness check (all 20 keys unique and non-digit keys labeled).

## Browser End-to-End, Accessibility & Responsive Verification (Headless Chromium)

Executed against `http://localhost:3000` using `playwright-cli` (headless Chromium):

- **All mandatory E2E workflows verified**:
  1. `2 + 3 = 5`
  2. `2 + 3 × 4 = 14` (with expression display `2 + 3 × 4 =`)
  3. `9 − 4 = 5` and `20 ÷ 5 = 4`
  4. `10 ÷ 0 =` renders `role="alert"` (`Error: Cannot divide by zero`)
  5. Error recovery (`8 + 2 = 10`) succeeds without page reload
  6. `2.5 × 2 = 5`
  7. Multi-digit `987` -> `AC` -> `0`
  8. `1234` -> Backspace -> `123`
  9. Physical keyboard (`Escape`, `6*7`, `Enter`) -> `42`
  10. Negative sign switching (`9`, `+/−`, `+`, `4`, `=`) -> `-5`
  11. Percentage (`50`, `%`) -> `0.5`
- **Accessibility checks verified**:
  - 20 semantic `<button>` elements, 0 missing accessible names.
  - Logical Tab traversal across all 20 keypad buttons with visible `focus-visible` outline.
  - `<output aria-live="off">` paired with single `aria-live="polite" aria-atomic="true"` live region (prevents duplicate speech announcements) and `role="alert"` for errors.
  - Zero console errors and zero console warnings.
- **Responsive & touch checks verified**:
  - `1440×900`, `1024×768`, `768×1024`, `390×844`, `375×812`, `320×568`, `720×450` (200% zoom equivalent), and `667×375` (landscape mobile): **0 horizontal overflow**, all buttons **>= 44 × 44 CSS px**.

## Static Quality & Build Verification

- `npx tsc --noEmit`: Passed with 0 errors.
- `npm run lint` (`eslint .`): Passed with 0 errors and 0 warnings.
- `NODE_ENV=production npm run build`: Passed cleanly; `/` statically prerendered (`14.6 kB` route JS, `117 kB` First Load JS).

## Testing Limitations

- Browser verification was executed in headless Chromium (the only browser binary installed in this container). Firefox and WebKit/Safari were not tested directly.
- Automated `axe-core` package is not installed in `package.json`; accessibility checks were performed via Playwright accessibility tree snapshots, DOM/ARIA attribute assertions, computed focus-outline inspection, contrast verification, and manual keyboard traversal.
- Screen-reader speech was validated via ARIA live-region and accessibility-tree inspection rather than a native OS screen reader (NVDA/VoiceOver).
