-- Ficha OP RPG: fichas por conta, campanhas e escudo do Narrador.
-- Rode tudo isto no Supabase: SQL Editor > New query > Run.

create table if not exists public.fichas (
  user_id   uuid    not null default auth.uid() references auth.users(id) on delete cascade,
  id        text    not null,
  nome      text    not null default '',
  dados     jsonb   not null,
  updated   bigint  not null,              -- horário da última edição, em milissegundos
  apagada   boolean not null default false, -- marca de exclusão, para sincronizar entre aparelhos
  criada_em timestamptz not null default now(),
  primary key (user_id, id)
);

-- Cada pessoa só enxerga e altera as próprias fichas.
alter table public.fichas enable row level security;

drop policy if exists "ler as próprias fichas" on public.fichas;
drop policy if exists "criar as próprias fichas" on public.fichas;
drop policy if exists "editar as próprias fichas" on public.fichas;
drop policy if exists "apagar as próprias fichas" on public.fichas;

create policy "ler as próprias fichas" on public.fichas
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "criar as próprias fichas" on public.fichas
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "editar as próprias fichas" on public.fichas
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "apagar as próprias fichas" on public.fichas
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Visitantes sem login não têm acesso nenhum.
revoke all on public.fichas from anon;
grant select, insert, update, delete on public.fichas to authenticated;

-- ============ CAMPANHAS ============
-- Quem cria a campanha é o Narrador (mestre). Os jogadores entram pelo link de convite,
-- ligando uma ficha à campanha. O mestre só pode LER as fichas ligadas; não edita.

create table if not exists public.campanhas (
  id        uuid primary key default gen_random_uuid(),
  mestre_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome      text not null default 'Minha campanha',
  criada_em timestamptz not null default now()
);
alter table public.campanhas enable row level security;

drop policy if exists "mestre gerencia a campanha" on public.campanhas;
create policy "mestre gerencia a campanha" on public.campanhas
  for all to authenticated
  using ((select auth.uid()) = mestre_id)
  with check ((select auth.uid()) = mestre_id);

revoke all on public.campanhas from anon;
grant select, insert, update, delete on public.campanhas to authenticated;

alter table public.fichas add column if not exists campanha_id uuid references public.campanhas(id) on delete set null;
create index if not exists fichas_campanha_idx on public.fichas (campanha_id);

drop policy if exists "mestre lê as fichas da campanha" on public.fichas;
create policy "mestre lê as fichas da campanha" on public.fichas
  for select to authenticated
  using (campanha_id in (select c.id from public.campanhas c where c.mestre_id = (select auth.uid())));

-- Quem tem o link descobre só o nome da campanha (e se é o mestre dela).
create or replace function public.campanha_info(cid uuid)
returns table (nome text, sou_mestre boolean)
language sql stable security definer set search_path = ''
as $$
  select c.nome, c.mestre_id = auth.uid() from public.campanhas c where c.id = cid;
$$;
revoke all on function public.campanha_info(uuid) from public, anon;
grant execute on function public.campanha_info(uuid) to authenticated;

-- O Narrador tira uma ficha da campanha dele (ela continua na conta do jogador, só sai do escudo).
create or replace function public.campanha_tirar_ficha(cid uuid, dono uuid, fid text)
returns void
language sql volatile security definer set search_path = ''
as $$
  update public.fichas f
     set campanha_id = null,
         dados = jsonb_set(f.dados, '{campId}', '""'::jsonb),
         updated = (extract(epoch from now()) * 1000)::bigint  -- mais nova: o site do jogador aceita a mudança
  where f.user_id = dono and f.id = fid and f.campanha_id = cid
    and exists (select 1 from public.campanhas c where c.id = cid and c.mestre_id = auth.uid());
$$;
revoke all on function public.campanha_tirar_ficha(uuid, uuid, text) from public, anon;
grant execute on function public.campanha_tirar_ficha(uuid, uuid, text) to authenticated;

-- ============ OWLBEAR RODEO (barras de PV e PP no token) ============
-- A ficha grava um resumo (PV/PP já calculados) e, se o jogador pedir, um código secreto aleatório.
-- A extensão do Owlbear lê SÓ o resumo, e SÓ de quem tem o código. Não precisa de login no Owlbear.
-- Trocar o código no site corta o acesso do código antigo.

alter table public.fichas add column if not exists resumo jsonb;
alter table public.fichas add column if not exists obr_codigo uuid;
create unique index if not exists fichas_obr_codigo_idx on public.fichas (obr_codigo) where obr_codigo is not null;

create or replace function public.ficha_barras(codigos uuid[])
returns table (codigo uuid, nome text, resumo jsonb, updated bigint)
language sql stable security definer set search_path = ''
as $$
  select f.obr_codigo, f.nome, f.resumo, f.updated
  from public.fichas f
  where cardinality(codigos) <= 60
    and f.obr_codigo = any (codigos)
    and not f.apagada;
$$;
revoke all on function public.ficha_barras(uuid[]) from public;
grant execute on function public.ficha_barras(uuid[]) to anon, authenticated;

-- ============ INIMIGOS DO NARRADOR ============
-- Fichas de inimigo ficam na conta Google de quem criou (o Narrador). Ninguém mais lê.
-- campanha_id diz em qual campanha o inimigo aparece primeiro; vazio = biblioteca geral do Narrador.
-- Apagar a campanha não apaga o inimigo: ele volta para a biblioteca geral.

create table if not exists public.inimigos (
  user_id     uuid    not null default auth.uid() references auth.users(id) on delete cascade,
  id          text    not null,
  campanha_id uuid    references public.campanhas(id) on delete set null,
  nome        text    not null default '',
  dados       jsonb   not null,
  updated     bigint  not null,
  apagada     boolean not null default false,
  criada_em   timestamptz not null default now(),
  primary key (user_id, id)
);
alter table public.inimigos enable row level security;

drop policy if exists "dono gerencia os inimigos" on public.inimigos;
create policy "dono gerencia os inimigos" on public.inimigos
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id
              and (campanha_id is null or campanha_id in (select c.id from public.campanhas c where c.mestre_id = (select auth.uid()))));

revoke all on public.inimigos from anon;
grant select, insert, update, delete on public.inimigos to authenticated;
