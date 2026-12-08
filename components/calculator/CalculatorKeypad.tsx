'use client';

import type { BinaryOperator, CalculatorAction } from '@/lib/calculator';
import { CalculatorButton } from './CalculatorButton';
import { KEYPAD_KEYS } from './keypad-config';

interface CalculatorKeypadProps {
  readonly activeOperator: BinaryOperator | null;
  readonly onAction: (action: CalculatorAction) => void;
}

export function CalculatorKeypad({
  activeOperator,
  onAction,
}: CalculatorKeypadProps) {
  return (
    <div
      role="group"
      aria-label="Calculator keypad"
      className="grid grid-cols-4 gap-2 sm:gap-2.5"
    >
      {KEYPAD_KEYS.map((keyConfig) => (
        <CalculatorButton
          key={keyConfig.id}
          keyConfig={keyConfig}
          isActiveOperator={
            keyConfig.operator !== undefined &&
            keyConfig.operator === activeOperator
          }
          onActivate={() => onAction(keyConfig.action)}
        />
      ))}
    </div>
  );
}
