# SmartCalc — Simple Calculator

SmartCalc is a lightweight, accurate, accessible, and secure web calculator for basic arithmetic. It is built with Next.js (App Router), React, TypeScript (strict mode), and Tailwind CSS with zero external network dependencies for calculation or typography.

## Features

- **Core arithmetic**: Addition (`+`), subtraction (`−`), multiplication (`×`), and division (`÷`).
- **Operator precedence**: Chained expressions follow conventional mathematical precedence (`×` and `÷` evaluated left-to-right before `+` and `−`).
- **Decimal & floating-point handling**: Prevents duplicate decimal separators and normalizes binary floating-point artifacts (e.g., `0.1 + 0.2 = 0.3`) without corrupting safe integers.
- **Percentage (`%`)**: Converts the current operand to its percentage equivalent (`value / 100`).
- **Sign switching (`+/−`)**: Toggles positive and negative signs for active operands, chained operands, and evaluated results.
- **Editing & reset**: Backspace (`⌫`) deletes the last digit or undoes a trailing operator; All Clear (`AC`) resets all state.
- **Full keyboard support**: `0–9`, `.`, `+`, `-`, `*` / `x`, `/`, `Enter` / `=`, `Backspace`, `Escape` / `Delete` / `C`, `%`, and `N` / `F9` for sign toggle.
- **Controlled error recovery**: Handles division by zero, incomplete expressions, overflow, and input limits safely without requiring a page reload.
- **WCAG 2.2 AA oriented accessibility**: Semantic HTML (`<button>`, `<output>`, `<main>`, `<header>`, `<aside>`), descriptive accessible names, non-repetitive screen-reader live announcements, high-contrast surfaces, `>= 44 × 44px` touch targets, `prefers-reduced-motion` support, and visible keyboard focus rings.

## Scripts

```bash
# Development server (port 3000)
npm run dev

# Production build & type check
NODE_ENV=production npm run build

# Lint check
npm run lint

# Run unit, integration, and security test suite
npx --yes tsx --test lib/calculator/engine.test.ts lib/calculator/formatter.test.ts lib/calculator/reducer.test.ts lib/calculator/security.test.ts

# Run test suite with coverage report
npx --yes tsx --test --experimental-test-coverage lib/calculator/engine.test.ts lib/calculator/formatter.test.ts lib/calculator/reducer.test.ts lib/calculator/security.test.ts
```

## Project Documentation

- [PROJECT_REQUIREMENTS.md](./PROJECT_REQUIREMENTS.md) — Exact scope, calculation rules, and non-functional requirements.
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Module boundaries, state model, and efficiency choices.
- [TESTING.md](./TESTING.md) — Automated unit, integration, security, E2E, and accessibility verification results.
- [SECURITY.md](./SECURITY.md) — Threat model, safe parser design, dependency audit, and residual limitations.
