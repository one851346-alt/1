'use client';

import { useEffect, useReducer } from 'react';
import type { BinaryOperator } from '@/lib/calculator';
import {
  calculatorReducer,
  initialCalculatorState,
  mapKeyboardEventToAction,
} from '@/lib/calculator';
import { CalculatorDisplay } from './CalculatorDisplay';
import { CalculatorKeypad } from './CalculatorKeypad';

export function Calculator() {
  const [state, dispatch] = useReducer(calculatorReducer, initialCalculatorState);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target instanceof HTMLElement ? event.target : null;
      const mapped = mapKeyboardEventToAction({
        key: event.key,
        ctrlKey: event.ctrlKey,
        metaKey: event.metaKey,
        altKey: event.altKey,
        targetTagName: target?.tagName,
        isContentEditable: target?.isContentEditable ?? false,
      });

      if (mapped === null) {
        return;
      }

      if (mapped.preventDefault) {
        event.preventDefault();
      }

      dispatch(mapped.action);
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  let activeOperator: BinaryOperator | null = null;
  if (!state.hasCurrentInput && state.tokens.length > 0 && state.error === null) {
    const lastToken = state.tokens[state.tokens.length - 1];
    if (lastToken.type === 'operator') {
      activeOperator = lastToken.value;
    }
  }

  return (
    <section
      aria-label="SmartCalc arithmetic calculator"
      className="w-full max-w-[400px] rounded-2xl bg-[#FFFFFF] p-4 sm:p-5 border border-[#D8D8D4] shadow-sm"
    >
      <CalculatorDisplay state={state} />
      <div className="mt-4">
        <CalculatorKeypad activeOperator={activeOperator} onAction={dispatch} />
      </div>
    </section>
  );
}
