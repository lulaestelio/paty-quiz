-- Execute este script no SQL Editor do seu projeto Supabase
-- Ele cria a tabela de respostas do quiz com Row Level Security (RLS) ativado.

create table if not exists public.quiz_responses (
  id uuid primary key default gen_random_uuid(),
  motivation text not null,
  motivation_label text not null,
  experience text not null,
  experience_label text not null,
  revenue text not null,
  revenue_label text not null,
  whatsapp text not null,
  whatsapp_digits text not null,
  instagram text not null,
  created_at timestamptz not null default now()
);

alter table public.quiz_responses enable row level security;

grant usage on schema public to anon, authenticated;
grant insert on table public.quiz_responses to anon, authenticated;

-- Permite que visitantes enviem respostas (INSERT) sem expor leituras públicas (SELECT)
drop policy if exists "Allow public quiz inserts" on public.quiz_responses;
create policy "Allow public quiz inserts"
  on public.quiz_responses
  for insert
  to anon, authenticated
  with check (true);
