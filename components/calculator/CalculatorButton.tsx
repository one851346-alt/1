'use client';

import { Delete } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { KeypadButtonVariant, KeypadKeyConfig } from './keypad-config';

interface CalculatorButtonProps {
  readonly keyConfig: KeypadKeyConfig;
  readonly isActiveOperator: boolean;
  readonly onActivate: () => void;
}

const VARIANT_CLASSES: Readonly<Record<KeypadButtonVariant, string>> = {
  digit:
    'bg-[#F8F8F6] text-[#18181B] border-[#DDDDD8] hover:bg-[#EFEFEB] active:bg-[#E5E5DF]',
  utility:
    'bg-[#E6E6E1] text-[#18181B] border-[#D3D3CC] hover:bg-[#DADAD3] active:bg-[#CECEC6]',
  operator:
    'bg-[#262B31] text-[#FFFFFF] border-[#1F2328] hover:bg-[#353C45] active:bg-[#1A1E22]',
  equals:
    'bg-[#C2410C] text-[#FFFFFF] border-[#9A3412] hover:bg-[#9A3412] active:bg-[#7C2D12]',
};

export function CalculatorButton({
  keyConfig,
  isActiveOperator,
  onActivate,
}: CalculatorButtonProps) {
  const isOperator = keyConfig.variant === 'operator';

  return (
    <button
      type="button"
      onClick={onActivate}
      aria-label={keyConfig.ariaLabel}
      aria-pressed={isOperator ? isActiveOperator : undefined}
      data-testid={`calc-key-${keyConfig.id}`}
      className={cn(
        'inline-flex min-h-[52px] min-w-[44px] sm:min-h-[58px] w-full items-center justify-center rounded-xl border font-semibold tabular-nums',
        'text-lg sm:text-xl leading-none select-none touch-manipulation',
        'transition-colors duration-100 motion-reduce:transition-none',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C81]',
        VARIANT_CLASSES[keyConfig.variant],
        isActiveOperator &&
          'ring-2 ring-inset ring-[#FFFFFF] bg-[#14171A] border-[#0F4C81]',
      )}
    >
      {keyConfig.isBackspaceIcon ? (
        <Delete className="h-5 w-5" aria-hidden="true" strokeWidth={2} />
      ) : keyConfig.ariaLabel ? (
        <span aria-hidden="true">{keyConfig.display}</span>
      ) : (
        keyConfig.display
      )}
    </button>
  );
}
