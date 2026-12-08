'use client';

import type { CalculatorState } from '@/lib/calculator';
import { formatInputForDisplay, formatTokensForDisplay } from '@/lib/calculator';
import { cn } from '@/lib/utils';

interface CalculatorDisplayProps {
  readonly state: CalculatorState;
}

function getValueSizeClass(displayText: string): string {
  const len = displayText.length;
  if (len <= 10) {
    return 'text-4xl sm:text-[2.75rem]';
  }
  if (len <= 14) {
    return 'text-3xl sm:text-4xl';
  }
  return 'text-2xl sm:text-3xl';
}

export function CalculatorDisplay({ state }: CalculatorDisplayProps) {
  const formattedValue = formatInputForDisplay(state.currentInput);
  const liveExpression =
    state.lastExpression ??
    (state.tokens.length > 0 ? formatTokensForDisplay(state.tokens) : '');

  return (
    <div
      className="rounded-xl bg-[#14171A] px-4 py-4 sm:px-5 sm:py-5 text-[#F8FAFC] border border-[#262B31]"
      aria-label="Calculation display panel"
    >
      <div
        data-testid="calculator-expression"
        aria-label="Current expression"
        className="min-h-[1.5rem] w-full overflow-x-auto whitespace-nowrap text-right font-mono text-sm sm:text-[0.95rem] tabular-nums text-[#B8C1CC]"
      >
        {liveExpression || '\u00A0'}
      </div>

      {state.error !== null ? (
        <div
          role="alert"
          data-testid="calculator-error"
          className="mt-2 flex min-h-[3.25rem] sm:min-h-[3.5rem] flex-col items-end justify-center text-right"
        >
          <p className="text-lg sm:text-xl font-semibold text-[#FCA5A5] leading-snug">
            Error: {state.error.message}
          </p>
          <p className="mt-0.5 text-xs sm:text-sm text-[#CBD5E1]">
            Enter a number or press AC to reset
          </p>
        </div>
      ) : (
        <div className="mt-2 flex min-h-[3.25rem] sm:min-h-[3.5rem] items-end justify-end">
          <output
            data-testid="calculator-display"
            aria-label="Calculator display"
            aria-live="off"
            className={cn(
              'w-full text-right font-mono font-semibold tabular-nums tracking-tight leading-tight break-all text-[#F8FAFC]',
              getValueSizeClass(formattedValue),
            )}
          >
            {formattedValue}
          </output>
        </div>
      )}

      <div
        data-testid="calculator-live-region"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {state.announcement}
      </div>
    </div>
  );
}
