import { Calculator } from '@/components/calculator/Calculator';
import { KeyboardGuide } from '@/components/calculator/KeyboardGuide';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="w-full border-b border-[#E2E2DD] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-[400px] lg:max-w-[748px] items-baseline justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-0">
          <h1 className="text-lg font-semibold tracking-tight text-[#18181B] whitespace-nowrap">
            SmartCalc
          </h1>
          <p className="text-sm text-[#52525B] truncate">
            Simple Calculator
          </p>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-3 py-6 sm:px-6 sm:py-10">
        <div className="flex w-full flex-col items-center justify-center gap-8 lg:flex-row lg:items-start lg:gap-12">
          <Calculator />
          <KeyboardGuide />
        </div>
      </main>
    </div>
  );
}
