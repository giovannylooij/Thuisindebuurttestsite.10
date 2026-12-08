-- Bewonersinitiatief en activiteit aan elkaar koppelen (08-12-2026).
-- Maakt een redactie-assistent via "Nieuw item" tegelijk een bewonersinitiatief
-- én een activiteit aan, dan krijgen beide hetzelfde koppel_id. Past de
-- assistent er later één aan, dan worden de gedeelde velden (naam, teksten,
-- adres, contact, tijden, foto, website, categorieën) ook in de andere bijgewerkt.
-- Alleen een kolom erbij (standaard leeg); er wordt niets gewijzigd of verwijderd.
-- Gedraaid door Giovanny op 08-12-2026 (controle gaf 2).

alter table public.clubjes      add column if not exists koppel_id uuid;
alter table public.activiteiten add column if not exists koppel_id uuid;

create index if not exists clubjes_koppel_id_idx      on public.clubjes (koppel_id)      where koppel_id is not null;
create index if not exists activiteiten_koppel_id_idx on public.activiteiten (koppel_id) where koppel_id is not null;

notify pgrst, 'reload schema';

-- Controle: moet 2 opleveren.
select count(*) as kolommen
  from information_schema.columns
 where table_schema = 'public' and column_name = 'koppel_id'
   and table_name in ('clubjes', 'activiteiten');
