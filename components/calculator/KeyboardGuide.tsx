interface ShortcutItem {
  readonly keys: string;
  readonly description: string;
}

const SHORTCUTS: readonly ShortcutItem[] = [
  { keys: '0 – 9, .', description: 'Enter numbers and decimal point' },
  { keys: '+, −, *, /', description: 'Add, subtract, multiply, divide' },
  { keys: 'Enter or =', description: 'Evaluate expression' },
  { keys: 'Backspace', description: 'Delete last digit or operator' },
  { keys: 'Esc or C', description: 'Clear all (AC)' },
  { keys: '%', description: 'Convert current value to percentage' },
  { keys: 'N or F9', description: 'Switch positive / negative sign' },
];

export function KeyboardGuide() {
  return (
    <aside
      aria-labelledby="keyboard-guide-heading"
      className="w-full max-w-[400px] lg:max-w-[300px] pt-2 lg:pt-4"
    >
      <h2
        id="keyboard-guide-heading"
        className="text-sm font-semibold text-[#18181B]"
      >
        Keyboard Controls
      </h2>
      <p className="mt-1 text-sm text-[#52525B] leading-relaxed">
        Standard operator precedence applies (× and ÷ before + and −).
      </p>
      <dl className="mt-4 divide-y divide-[#E4E4E0] border-t border-b border-[#E4E4E0]">
        {SHORTCUTS.map((item) => (
          <div
            key={item.keys}
            className="flex items-baseline justify-between gap-4 py-2 text-sm"
          >
            <dt className="shrink-0 font-mono text-xs font-semibold text-[#18181B]">
              <kbd className="font-mono">{item.keys}</kbd>
            </dt>
            <dd className="text-right text-xs text-[#3F3F46]">
              {item.description}
            </dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
