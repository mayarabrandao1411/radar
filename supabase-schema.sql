-- ═══════════════════════════════════════════════════════════════
-- RADAR ÚTIL — Schema do banco de dados (Supabase / PostgreSQL)
-- Execute este arquivo no Supabase: SQL Editor → New Query → Run
-- ═══════════════════════════════════════════════════════════════

-- ── 1. TABELA DE PRODUTOS ────────────────────────────────────────
create table if not exists produtos (
  id          bigint primary key,
  nome        text not null,
  categoria   text not null check (categoria in ('beleza','autocuidado','treino','comida','roupas')),
  resumo      text,
  imagem      text,
  "linkShopee" text,
  ativo       boolean default true,
  "atualizadoEm" date default current_date
);

-- ── 2. TABELA DE CONFIGURAÇÕES DO SITE ──────────────────────────
-- Linha única (id = 1) com todo o JSON de config
create table if not exists site_config (
  id    int primary key default 1,
  dados jsonb not null default '{}'::jsonb,
  constraint site_config_single_row check (id = 1)
);

-- Insere linha padrão se não existir
insert into site_config (id, dados)
values (1, '{
  "nome": "Radar Útil",
  "subtitulo": "Achadinhos",
  "bio": "Achadinhos selecionados da Shopee — só o que vale a pena, com link direto pra você.",
  "instagram": "https://instagram.com/radarutil",
  "tiktok": "https://tiktok.com/@radarutil",
  "redesTexto": "Novos achadinhos toda semana com reviews em vídeo. Salva o site e volta sempre!",
  "banners": [{"id":1,"imagem":"","titulo":"Os melhores achadinhos da Shopee","subtitulo":"Selecionados com carinho pra você","link":""}]
}'::jsonb)
on conflict (id) do nothing;

-- ── 3. ROW LEVEL SECURITY (RLS) ──────────────────────────────────
-- Leitura pública (site público pode ler)
alter table produtos enable row level security;
alter table site_config enable row level security;

-- Qualquer um pode LER
create policy "leitura publica produtos"
  on produtos for select using (true);

create policy "leitura publica config"
  on site_config for select using (true);

-- Apenas usuários autenticados podem ESCREVER
create policy "escrita autenticada produtos"
  on produtos for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "escrita autenticada config"
  on site_config for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ── 4. BUCKET DE IMAGENS ─────────────────────────────────────────
-- Execute separadamente em Storage → New Bucket se preferir UI:
insert into storage.buckets (id, name, public)
values ('imagens', 'imagens', true)
on conflict (id) do nothing;

-- Política: leitura pública
create policy "imagens publicas"
  on storage.objects for select
  using (bucket_id = 'imagens');

-- Política: upload apenas autenticado
create policy "upload autenticado"
  on storage.objects for insert
  with check (bucket_id = 'imagens' and auth.role() = 'authenticated');

create policy "delete autenticado"
  on storage.objects for delete
  using (bucket_id = 'imagens' and auth.role() = 'authenticated');
