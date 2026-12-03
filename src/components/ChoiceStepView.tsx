import { Check } from 'lucide-react';
import type { ChoiceStep, QuizOption } from '../data/quizData';

interface ChoiceStepViewProps {
  step: ChoiceStep;
  selectedOptionId: string | null;
  onSelect: (option: QuizOption) => void;
  onContinue: () => void;
}

export function ChoiceStepView({
  step,
  selectedOptionId,
  onSelect,
  onContinue,
}: ChoiceStepViewProps) {
  const fullQuestion = `${step.questionLead} ${step.questionAccent}`;
  const hasSelection = selectedOptionId !== null;

  return (
    <div>
      <h1
        className="text-[26px] sm:text-[29px] font-bold leading-[1.2] tracking-[-0.02em] text-white"
        style={{ textWrap: 'balance' }}
      >
        {step.questionLead}{' '}
        <span className="text-[#EC4899]">{step.questionAccent}</span>
      </h1>

      <div
        className="mt-6 flex flex-col gap-3.5"
        role="radiogroup"
        aria-label={fullQuestion}
      >
        {step.options.map((option) => {
          const isSelected = selectedOptionId === option.id;

          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelect(option)}
              className={`group relative flex w-full min-h-[60px] items-center justify-between gap-4 rounded-[18px] px-5 py-[17px] text-left transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4899] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070407] active:scale-[0.985] cursor-pointer ${
                isSelected
                  ? 'quiz-option-selected text-white'
                  : 'quiz-option-idle text-[#F2EEF2]'
              }`}
            >
              <div className="min-w-0 flex-1">
                {option.prefix && option.description ? (
                  <div className="flex flex-col gap-0.5">
                    <span
                      className={`text-[15px] font-semibold leading-[1.35] transition-colors ${
                        isSelected
                          ? 'text-[#F9A8D4]'
                          : 'text-white group-hover:text-[#FBCFE8]'
                      }`}
                    >
                      {option.prefix.replace(/:$/, '')}
                    </span>
                    <span className="text-[13.5px] font-normal leading-[1.45] text-[#C8C0C8]">
                      {option.description}
                    </span>
                  </div>
                ) : (
                  <span className="block text-[15px] font-normal leading-[1.48] tracking-[-0.005em]">
                    {option.label}
                  </span>
                )}
              </div>

              <span
                aria-hidden="true"
                className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                  isSelected
                    ? 'border-[#EC4899] bg-[#EC4899] text-white shadow-[0_0_12px_rgba(236,72,153,0.6)]'
                    : 'border-[#8D7F8B]/75 bg-transparent text-transparent group-hover:border-[#EC4899]/80'
                }`}
              >
                <Check className="h-3.5 w-3.5 stroke-[2.75]" />
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        disabled={!hasSelection}
        onClick={onContinue}
        className={`mt-6 w-full min-h-[56px] rounded-[18px] px-6 py-3.5 text-[13.5px] font-bold uppercase tracking-[0.16em] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB340] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070407] whitespace-nowrap ${
          hasSelection
            ? 'cta-burnt-yellow text-[#180B03] cursor-pointer'
            : 'border border-[#D4901E]/20 bg-[#18120B]/85 text-[#8A7554] cursor-not-allowed'
        }`}
      >
        CONTINUAR
      </button>
    </div>
  );
}
