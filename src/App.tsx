import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, Info } from 'lucide-react';
import { CHOICE_STEPS, TOTAL_STEPS, type QuizOption } from './data/quizData';
import { ChoiceStepView } from './components/ChoiceStepView';
import { ContactStepView } from './components/ContactStepView';
import { ThankYouStepView } from './components/ThankYouStepView';

interface QuizAnswers {
  motivation: string | null;
  experience: string | null;
  revenue: string | null;
  whatsapp: string;
  instagram: string;
}

const INITIAL_ANSWERS: QuizAnswers = {
  motivation: null,
  experience: null,
  revenue: null,
  whatsapp: '',
  instagram: '',
};

type StepNumber = 1 | 2 | 3 | 4 | 5;

export default function App() {
  const [step, setStep] = useState<StepNumber>(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [answers, setAnswers] = useState<QuizAnswers>(INITIAL_ANSWERS);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (step === 4) {
      fetch('/api/health', { credentials: 'same-origin' }).catch(() => {
        // Silent warm-up so backend is awake before user submits
      });
    }
  }, [step]);

  function goToStep(nextStep: StepNumber, nextDirection: 1 | -1) {
    setDirection(nextDirection);
    setStep(nextStep);
  }

  function handleChoiceSelect(
    field: 'motivation' | 'experience' | 'revenue',
    option: QuizOption
  ) {
    setAnswers((prev) => ({
      ...prev,
      [field]: option.id,
    }));
  }

  function handleChoiceContinue(currentStep: 1 | 2 | 3) {
    const field = CHOICE_STEPS[currentStep].field;
    if (!answers[field]) return;
    goToStep((currentStep + 1) as StepNumber, 1);
  }

  function handleBack() {
    if (step > 1 && step < 5 && !isSubmitting) {
      setSubmitError(null);
      goToStep((step - 1) as StepNumber, -1);
    }
  }

  async function postQuizSubmission(): Promise<Response> {
    return fetch('/api/quiz-submissions', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(answers),
    });
  }

  async function handleContactSubmit() {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      let response = await postQuizSubmission();
      let contentType = response.headers.get('content-type') ?? '';
      let isJson = contentType.includes('application/json');

      // Retry once if proxy/server returned a transient non-JSON gateway error while waking up
      if (!response.ok && !isJson && response.status >= 502) {
        await new Promise((resolve) => setTimeout(resolve, 1200));
        response = await postQuizSubmission();
        contentType = response.headers.get('content-type') ?? '';
        isJson = contentType.includes('application/json');
      }

      if (!response.ok || !isJson) {
        if (isJson) {
          const data = (await response.json()) as { error?: string };
          if (typeof data.error === 'string' && data.error.trim()) {
            setSubmitError(data.error);
            return;
          }
        }

        if (response.redirected || contentType.includes('text/html')) {
          setSubmitError(
            'Sua sessão do preview expirou ou a página precisa ser recarregada. Atualize a página e tente novamente.'
          );
          return;
        }

        setSubmitError(
          'Não foi possível enviar suas respostas. Tente novamente em instantes.'
        );
        return;
      }

      goToStep(5, 1);
    } catch {
      setSubmitError(
        'Erro de conexão ao enviar suas respostas. Verifique sua internet e tente novamente.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleRestart() {
    setAnswers(INITIAL_ANSWERS);
    setSubmitError(null);
    goToStep(1, -1);
  }

  const formattedStep = String(step).padStart(2, '0');
  const formattedTotal = String(TOTAL_STEPS).padStart(2, '0');
  const progressRatio = step / TOTAL_STEPS;
  const showBackButton = step > 1 && step < 5;

  const transitionVariants = {
    initial: shouldReduceMotion
      ? { opacity: 0 }
      : { opacity: 0, y: direction > 0 ? 10 : -10 },
    animate: { opacity: 1, y: 0 },
    exit: shouldReduceMotion
      ? { opacity: 0 }
      : { opacity: 0, y: direction > 0 ? -10 : 10 },
  };

  return (
    <main className="quiz-obsidian-canvas relative min-h-[100dvh] w-full overflow-hidden flex flex-col items-center justify-center px-5 py-7 sm:px-6 sm:py-10">
      {/* Ambient corner glows & curved line accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div
          className="absolute -top-28 -right-24 h-80 w-80 rounded-full blur-3xl opacity-45"
          style={{
            background:
              'radial-gradient(circle, rgba(236, 72, 153, 0.55) 0%, rgba(157, 23, 77, 0.25) 45%, transparent 72%)',
          }}
        />
        <div className="absolute -top-36 -right-28 h-[280px] w-[280px] rounded-full border border-[#EC4899]/25" />

        <div
          className="absolute -bottom-32 -left-24 h-80 w-80 rounded-full blur-3xl opacity-40"
          style={{
            background:
              'radial-gradient(circle, rgba(219, 39, 119, 0.5) 0%, rgba(131, 24, 67, 0.22) 45%, transparent 72%)',
          }}
        />
        <div className="absolute -bottom-44 -left-28 h-[260px] w-[260px] rounded-full border border-[#EC4899]/25" />
      </div>

      {/* Main Full-Bleed Mobile Content Column */}
      <div className="relative z-10 w-full max-w-[430px] flex flex-col">
        {/* Top Bar: Step Counter + Back Action */}
        <header className="flex items-center justify-between min-h-[44px]">
          <div
            className="font-sans tabular-nums text-[15px] tracking-[0.06em]"
            aria-label={`Etapa ${step} de ${TOTAL_STEPS}`}
          >
            <span className="font-semibold text-white">{formattedStep}</span>
            <span className="mx-2 text-[#6F6870]">/</span>
            <span className="font-medium text-[#7D757E]">{formattedTotal}</span>
          </div>

          {showBackButton ? (
            <button
              type="button"
              onClick={handleBack}
              disabled={isSubmitting}
              className="min-h-[44px] min-w-[44px] -mr-2 px-3 inline-flex items-center justify-end gap-1 rounded-full text-[12px] font-medium uppercase tracking-[0.14em] text-[#9E959E] transition-all duration-150 hover:bg-white/[0.05] hover:text-white active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4899] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
            >
              <ChevronLeft className="h-3.5 w-3.5 stroke-[2]" aria-hidden="true" />
              <span>VOLTAR</span>
            </button>
          ) : (
            <span className="min-h-[44px]" aria-hidden="true" />
          )}
        </header>

        {/* Progress Bar */}
        <div
          className="mt-2 h-[5px] w-full overflow-hidden rounded-full bg-white/[0.11]"
          role="progressbar"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={TOTAL_STEPS}
          aria-label="Progresso do questionário"
        >
          <div
            className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{ transform: `scaleX(${progressRatio})` }}
          />
        </div>

        {/* Active Step Content */}
        <div className={step < 5 ? 'mt-8' : 'mt-10'}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              variants={transitionVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {(step === 1 || step === 2 || step === 3) && (
                <ChoiceStepView
                  step={CHOICE_STEPS[step]}
                  selectedOptionId={answers[CHOICE_STEPS[step].field]}
                  onSelect={(option) =>
                    handleChoiceSelect(CHOICE_STEPS[step].field, option)
                  }
                  onContinue={() => handleChoiceContinue(step)}
                />
              )}

              {step === 4 && (
                <ContactStepView
                  whatsapp={answers.whatsapp}
                  instagram={answers.instagram}
                  isSubmitting={isSubmitting}
                  submitError={submitError}
                  onChangeWhatsapp={(value) => {
                    if (submitError) setSubmitError(null);
                    setAnswers((prev) => ({ ...prev, whatsapp: value }));
                  }}
                  onChangeInstagram={(value) => {
                    if (submitError) setSubmitError(null);
                    setAnswers((prev) => ({ ...prev, instagram: value }));
                  }}
                  onSubmit={handleContactSubmit}
                />
              )}

              {step === 5 && <ThankYouStepView onRestart={handleRestart} />}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Privacy Note with Info Icon */}
        {step < 5 && (
          <div className="mt-6 flex items-start gap-2.5 text-[13px] leading-[1.45] text-[#8E858E]">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-[#7D747D]"
              aria-hidden="true"
            />
            <p>
              Suas informações são confidenciais e usadas apenas para contato.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
