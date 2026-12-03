-- Interne notities bij items (wens schoonvader/Giovanny, 03-12-2026).
-- Een redactie-assistent schrijft een notitie voor de redactie; Margareth ziet
-- in de lijst dat er een notitie is en leest hem in een venster.
-- Eigen tabel, zodat de notities NIET via de openbare koppeling van de website
-- te lezen zijn: alleen ingelogde CMS-gebruikers mogen erbij.
-- Alleen iets erbij; er verdwijnt niets. Mag vóór of na de push.

create table if not exists public.interne_notities (
  id            bigint generated always as identity primary key,
  tabel         text not null,
  rij_id        text not null,
  tekst         text not null default '',
  door_email    text,
  bijgewerkt_op timestamptz not null default now(),
  unique (tabel, rij_id)
);

alter table public.interne_notities enable row level security;

drop policy if exists "interne notities lezen"     on public.interne_notities;
drop policy if exists "interne notities toevoegen" on public.interne_notities;
drop policy if exists "interne notities bijwerken" on public.interne_notities;

create policy "interne notities lezen"     on public.interne_notities
  for select to authenticated using (true);
create policy "interne notities toevoegen" on public.interne_notities
  for insert to authenticated with check (true);
create policy "interne notities bijwerken" on public.interne_notities
  for update to authenticated using (true) with check (true);

revoke all on public.interne_notities from anon;
grant select, insert, update on public.interne_notities to authenticated;

notify pgrst, 'reload schema';
