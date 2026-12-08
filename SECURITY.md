# SmartCalc — Security Overview

## Threat Model & Minimal Attack Surface

SmartCalc is a purely local, stateless, client-side arithmetic calculator:

- **No authentication required**: The application holds no user accounts, credentials, or privileged roles.
- **No backend or external APIs required**: All arithmetic executes deterministically in the browser. Runtime verification confirmed zero outbound external network requests.
- **No persistent user data**: SmartCalc does not read or write cookies, `localStorage`, `sessionStorage`, or analytics beacons, and requests zero browser permissions.

## Safe Arithmetic Evaluation

SmartCalc never passes input to `eval()`, `new Function()`, or any dynamic code execution primitive.

- **Strict lexer (`tokenizeExpression`)**: Accepts only ASCII digits (`0–9`), decimal point (`.`), whitespace, unary minus, and explicit binary operators (`+`, `-`, `*`, `/`, `×`, `÷`, `−`). Every other character or token is rejected immediately with `INVALID_EXPRESSION`.
- **Structural validation (`evaluateTokens`)**: Enforces alternating `number`, `operator`, `number` grammar, verifies every operand with `Number.isFinite()`, and validates every operator against an explicit allowlist (`VALID_OPERATORS`).
- **Bounded input**: Enforces `MAX_INPUT_DIGITS = 16`, `MAX_EXPRESSION_TOKENS = 63`, and `MAX_RAW_EXPRESSION_LENGTH = 256` to prevent CPU/memory abuse from malformed or oversized inputs.
- **Safe error handling**: Division by zero (`right === 0`) and non-finite results (`!Number.isFinite`) return structured user-facing errors without throwing unhandled exceptions or exposing stack traces.
- **Safe DOM rendering**: Uses React's default text escaping exclusively; zero `dangerouslySetInnerHTML`, `.innerHTML`, or `document.write` calls exist in application code.

## Verification Performed

1. **Automated static security test (`lib/calculator/security.test.ts`)**: Scans all application `.ts`/`.tsx` files under `app/`, `components/`, and `lib/` for forbidden execution, DOM injection, storage, and network primitives — passed (`0` violations).
2. **Adversarial input testing**: Verified rejection of code-injection strings (`alert(1)`, `process.exit(1)`, `constructor.constructor("return 1")()`, `Math.pow(2, 3)`, `eval("1+1")`, `new Function("return 1")()`, `0x10 + 1`, `1e1000`).
3. **Dependency audit (`bun audit`)**: Inspected the full workspace dependency tree.

## Dependency Audit Findings & Residual Limitations

- **Runtime dependencies imported by SmartCalc**: `next`, `react`, `react-dom`, `lucide-react`, `clsx`, `tailwind-merge` — zero advisories reported against these runtime imports.
- **Pre-installed template/build tooling advisories**: `bun audit` reported 33 advisories (23 high, 10 moderate) solely within pre-installed starter/dev/build packages (`firebase-tools`, `eslint`, `postcss`, `@tailwindcss/postcss`, `@tailwindcss/typography`, `@google/genai` transitive trees such as `tar`, `minimatch`, `glob`, `uuid`, `@opentelemetry/core`). None of these packages are imported by SmartCalc's runtime code or bundled into client JavaScript. Because upgrading starter template dev-tooling major versions risks breaking the workspace lockfile and build toolchain compatibility, those transitive advisories are documented here rather than performing unverified major upgrades.
- **Residual scope note**: No application can be declared 100% immune to future browser, runtime, or dependency vulnerabilities; ongoing security relies on keeping Next.js, React, and build dependencies patched in deployment environments and configuring standard HTTP security headers (such as CSP) at the hosting layer.
