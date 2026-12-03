import { useState, type FormEvent } from 'react';
import { AlertCircle } from 'lucide-react';
import { extractDigits, formatBrazilianPhone } from '../data/quizData';

interface ContactStepViewProps {
  whatsapp: string;
  instagram: string;
  isSubmitting?: boolean;
  submitError?: string | null;
  onChangeWhatsapp: (value: string) => void;
  onChangeInstagram: (value: string) => void;
  onSubmit: () => void | Promise<void>;
}

interface FieldErrors {
  whatsapp?: string;
  instagram?: string;
}

export function ContactStepView({
  whatsapp,
  instagram,
  isSubmitting = false,
  submitError = null,
  onChangeWhatsapp,
  onChangeInstagram,
  onSubmit,
}: ContactStepViewProps) {
  const [errors, setErrors] = useState<FieldErrors>({});

  function handleWhatsappChange(nextRaw: string) {
    const formatted = formatBrazilianPhone(nextRaw);
    onChangeWhatsapp(formatted);
    if (errors.whatsapp) {
      setErrors((prev) => ({ ...prev, whatsapp: undefined }));
    }
  }

  function handleInstagramChange(nextValue: string) {
    onChangeInstagram(nextValue);
    if (errors.instagram) {
      setErrors((prev) => ({ ...prev, instagram: undefined }));
    }
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const nextErrors: FieldErrors = {};
    const phoneDigits = extractDigits(whatsapp);
    const cleanedInstagram = instagram.trim().replace(/^@+/, '');

    if (phoneDigits.length < 10) {
      nextErrors.whatsapp = 'Informe seu WhatsApp completo com DDD.';
    }

    if (cleanedInstagram.length < 2) {
      nextErrors.instagram = 'Informe seu @ ou link do perfil no Instagram.';
    }

    if (nextErrors.whatsapp || nextErrors.instagram) {
      setErrors(nextErrors);
      return;
    }

    void onSubmit();
  }

  return (
    <form onSubmit={handleFormSubmit} noValidate className="flex flex-col">
      <div>
        <label
          htmlFor="quiz-whatsapp"
          className="block text-[25px] sm:text-[27px] font-bold leading-[1.2] tracking-[-0.02em] text-white"
        >
          Seu <span className="text-[#EC4899]">WhatsApp?</span>
        </label>

        <input
          id="quiz-whatsapp"
          name="whatsapp"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          disabled={isSubmitting}
          value={whatsapp}
          onChange={(e) => handleWhatsappChange(e.target.value)}
          placeholder="(DDD + número)"
          aria-invalid={Boolean(errors.whatsapp)}
          aria-describedby={errors.whatsapp ? 'whatsapp-error' : undefined}
          className={`mt-4 w-full min-h-[48px] bg-transparent border-b pb-3 pt-2 text-base text-white placeholder:text-[#7A717A] transition-colors focus:outline-none disabled:opacity-60 ${
            errors.whatsapp
              ? 'border-[#FB7185] focus:border-[#FB7185]'
              : 'border-white/20 focus:border-[#EC4899]'
          }`}
        />

        {errors.whatsapp && (
          <p
            id="whatsapp-error"
            role="alert"
            className="mt-2 flex items-center gap-1.5 text-[13px] text-[#FDA4AF]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.whatsapp}</span>
          </p>
        )}
      </div>

      <div className="mt-8">
        <label
          htmlFor="quiz-instagram"
          className="block text-[25px] sm:text-[27px] font-bold leading-[1.2] tracking-[-0.02em] text-white"
        >
          Qual o @ do <span className="text-[#EC4899]">Instagram?</span>
        </label>

        <input
          id="quiz-instagram"
          name="instagram"
          type="text"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          disabled={isSubmitting}
          value={instagram}
          onChange={(e) => handleInstagramChange(e.target.value)}
          placeholder="@arroba ou link do perfil"
          aria-invalid={Boolean(errors.instagram)}
          aria-describedby={errors.instagram ? 'instagram-error' : undefined}
          className={`mt-4 w-full min-h-[48px] bg-transparent border-b pb-3 pt-2 text-base text-white placeholder:text-[#7A717A] transition-colors focus:outline-none disabled:opacity-60 ${
            errors.instagram
              ? 'border-[#FB7185] focus:border-[#FB7185]'
              : 'border-white/20 focus:border-[#EC4899]'
          }`}
        />

        {errors.instagram && (
          <p
            id="instagram-error"
            role="alert"
            className="mt-2 flex items-center gap-1.5 text-[13px] text-[#FDA4AF]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.instagram}</span>
          </p>
        )}
      </div>

      {submitError && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-2 rounded-[14px] border border-[#FB7185]/35 bg-[#FB7185]/10 px-4 py-3 text-[13px] leading-[1.45] text-[#FDA4AF]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="cta-burnt-yellow mt-9 w-full min-h-[56px] rounded-[18px] px-6 py-3.5 text-[13.5px] font-bold uppercase tracking-[0.16em] text-[#180B03] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB340] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070407] disabled:opacity-70 disabled:cursor-wait cursor-pointer whitespace-nowrap"
      >
        {isSubmitting ? 'ENVIANDO...' : 'CONTINUAR'}
      </button>
    </form>
  );
}
