export interface QuizOption {
  id: string;
  label: string;
  prefix?: string;
  description?: string;
}

export interface ChoiceStep {
  stepNumber: number;
  field: 'motivation' | 'experience' | 'revenue';
  questionLead: string;
  questionAccent: string;
  options: QuizOption[];
}

export const TOTAL_STEPS = 5;

export const CHOICE_STEPS: Record<1 | 2 | 3, ChoiceStep> = {
  1: {
    stepNumber: 1,
    field: 'motivation',
    questionLead: 'O que te fez',
    questionAccent: 'clicar aqui?',
    options: [
      {
        id: 'restriction-unfair',
        label:
          'Sinto que tudo que posto é punido e outras modelos postam livremente.',
      },
      {
        id: 'restriction-sales',
        label:
          'Sempre que começo a vender muito minha conta é restringida.',
      },
      {
        id: 'stuck-revenue',
        label:
          'Me sinto travada e nunca consigo manter um faturamento alto constante',
      },
      {
        id: 'beginner-growth',
        label: 'Sou iniciante/intermediária e quero crescer no mercado',
      },
    ],
  },
  2: {
    stepNumber: 2,
    field: 'experience',
    questionLead: 'Qual seu nível de experiência criando conteúdo',
    questionAccent: 'no Instagram?',
    options: [
      {
        id: 'beginner',
        prefix: 'Iniciante:',
        description: 'Nunca criei conteúdo profissionalmente.',
        label: 'Iniciante: Nunca criei conteúdo profissionalmente.',
      },
      {
        id: 'intermediate',
        prefix: 'Intermediária:',
        description: 'Já crio alguns conteúdos, mas ainda estou aprendendo.',
        label: 'Intermediária: Já crio alguns conteúdos, mas ainda estou aprendendo.',
      },
      {
        id: 'advanced',
        prefix: 'Avançada:',
        description: 'Tenho experiência e facilidade para gravar vídeos.',
        label: 'Avançada: Tenho experiência e facilidade para gravar vídeos.',
      },
      {
        id: 'influencer',
        prefix: 'Influenciadora:',
        description:
          'Já tenho presença nas redes sociais e um público engajado',
        label:
          'Influenciadora: Já tenho presença nas redes sociais e um público engajado',
      },
    ],
  },
  3: {
    stepNumber: 3,
    field: 'revenue',
    questionLead: 'Quanto você vendeu',
    questionAccent: 'no último mês?',
    options: [
      {
        id: 'tier-0-1k',
        label: 'R$ 0 até 1 mil',
      },
      {
        id: 'tier-2-5k',
        label: 'R$ 2 até 5 mil',
      },
      {
        id: 'tier-6-10k',
        label: 'R$ 6 até 10 mil',
      },
      {
        id: 'tier-11k-plus',
        label: 'Mais de R$ 11 mil',
      },
    ],
  },
};

export function formatBrazilianPhone(rawValue: string): string {
  let digits = rawValue.replace(/\D/g, '');

  if (digits.length >= 12 && digits.startsWith('55')) {
    digits = digits.slice(2);
  } else if (digits.length >= 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }

  digits = digits.slice(0, 11);

  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }

  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function extractDigits(value: string): string {
  return value.replace(/\D/g, '');
}
