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
