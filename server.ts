import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import { CHOICE_STEPS, extractDigits } from './src/data/quizData.ts';

interface QuizSubmissionPayload {
  motivation?: unknown;
  experience?: unknown;
  revenue?: unknown;
  whatsapp?: unknown;
  instagram?: unknown;
}

function normalizeSupabaseUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  const withoutRestSuffix = trimmed
    .replace(/\/rest\/v1\/?$/i, '')
    .replace(/\/+$/, '');

  try {
    const parsed = new URL(withoutRestSuffix);
    if (parsed.protocol !== 'https:') {
      return null;
    }
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '169.254.169.254' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

function findOptionLabel(
  stepNumber: 1 | 2 | 3,
  optionId: unknown
): string | null {
  if (typeof optionId !== 'string') return null;
  const match = CHOICE_STEPS[stepNumber].options.find(
    (option) => option.id === optionId
  );
  return match ? match.label : null;
}

function sanitizeInstagramInput(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().replace(/[\u0000-\u001F\u007F]/g, '');
  const withoutAt = cleaned.replace(/^@+/, '');
  if (withoutAt.length < 2 || cleaned.length > 500) {
    return null;
  }
  return cleaned;
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({ ok: true });
  });

  app.post('/api/quiz-submissions', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as QuizSubmissionPayload;

    const motivationLabel = findOptionLabel(1, body.motivation);
    const experienceLabel = findOptionLabel(2, body.experience);
    const revenueLabel = findOptionLabel(3, body.revenue);

    if (!motivationLabel || !experienceLabel || !revenueLabel) {
      res.status(400).json({
        error: 'Selecione todas as opções do questionário antes de enviar.',
      });
      return;
    }

    if (typeof body.whatsapp !== 'string') {
      res.status(400).json({
        error: 'Informe seu WhatsApp completo com DDD.',
      });
      return;
    }

    const whatsappTrimmed = body.whatsapp.trim();
    const whatsappDigits = extractDigits(whatsappTrimmed);
    if (whatsappDigits.length < 10 || whatsappDigits.length > 15) {
      res.status(400).json({
        error: 'Informe um número de WhatsApp válido com DDD.',
      });
      return;
    }

    const instagram = sanitizeInstagramInput(body.instagram);
    if (!instagram) {
      res.status(400).json({
        error: 'Informe seu @ ou link do perfil no Instagram.',
      });
      return;
    }

    const rawSupabaseUrl = process.env.SUPABASE_URL ?? '';
    const supabaseAnonKey = (process.env.SUPABASE_ANON_KEY ?? '').trim();
    const normalizedUrl = normalizeSupabaseUrl(rawSupabaseUrl);

    if (!normalizedUrl || !supabaseAnonKey) {
      res.status(503).json({
        error:
          'Integração com o banco de dados ainda não foi configurada no servidor.',
      });
      return;
    }

    try {
      const supabase = createClient(normalizedUrl, supabaseAnonKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      });

      const { error } = await supabase.from('quiz_responses').insert({
        motivation: body.motivation as string,
        motivation_label: motivationLabel,
        experience: body.experience as string,
        experience_label: experienceLabel,
        revenue: body.revenue as string,
        revenue_label: revenueLabel,
        whatsapp: whatsappTrimmed,
        whatsapp_digits: whatsappDigits,
        instagram,
      });

      if (error) {
        console.error('Supabase insert failed:', error.code ?? 'UNKNOWN_ERROR');
        res.status(502).json({
          error:
            'Não foi possível salvar suas respostas no momento. Tente novamente em instantes.',
        });
        return;
      }

      res.status(201).json({ ok: true });
    } catch {
      console.error('Unexpected error while saving quiz submission.');
      res.status(500).json({
        error: 'Erro interno ao enviar suas respostas. Tente novamente.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(import.meta.dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
