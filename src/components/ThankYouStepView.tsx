import { Check } from 'lucide-react';

interface ThankYouStepViewProps {
  onRestart: () => void;
}

export function ThankYouStepView({ onRestart }: ThankYouStepViewProps) {
  return (
    <div className="py-8 text-center flex flex-col items-center">
      <div
        className="flex h-16 w-16 items-center justify-center rounded-full border border-[#EC4899]/50 bg-[#EC4899]/15 text-[#F472B6] shadow-[0_0_28px_rgba(236,72,153,0.3)]"
        aria-hidden="true"
      >
        <Check className="h-7 w-7 stroke-[2.4]" />
      </div>

      <h1
        className="mt-6 text-[26px] sm:text-[28px] font-bold leading-[1.22] tracking-[-0.02em] text-white"
        style={{ textWrap: 'balance' }}
      >
        Agradecemos pela{' '}
        <span className="text-[#EC4899]">sua presença</span>
      </h1>

      <p className="mt-3 max-w-[28ch] text-[15px] leading-[1.6] text-[#B5ACB5]">
        Entraremos em contato em breve.
      </p>

      <button
        type="button"
        onClick={onRestart}
        className="quiz-option-idle mt-9 min-h-[48px] rounded-[16px] px-6 py-3 text-[12px] font-medium uppercase tracking-[0.16em] text-[#E6DEE6] transition-all duration-200 hover:text-white active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4899] cursor-pointer whitespace-nowrap"
      >
        Responder novamente
      </button>
    </div>
  );
}
