-- Eén item in meerdere tabbladen (15-12-2026), vervolg op koppelen-initiatief-activiteit.sql.
-- Bewonersinitiatieven en activiteiten hebben al een koppel_id. Nieuws,
-- voorzieningen en netwerken krijgen die er hier bij, zodat de redactie-assistent
-- één item in alle vijf de tabbladen kan beheren.
-- Alleen een kolom erbij (standaard leeg); er wordt niets gewijzigd of verwijderd.
-- Gedraaid door Giovanny op 15-12-2026 (controle gaf 5).

alter table public.nieuws        add column if not exists koppel_id uuid;
alter table public.voorzieningen add column if not exists koppel_id uuid;
alter table public.netwerken     add column if not exists koppel_id uuid;

create index if not exists nieuws_koppel_id_idx        on public.nieuws (koppel_id)        where koppel_id is not null;
create index if not exists voorzieningen_koppel_id_idx on public.voorzieningen (koppel_id) where koppel_id is not null;
create index if not exists netwerken_koppel_id_idx     on public.netwerken (koppel_id)     where koppel_id is not null;

notify pgrst, 'reload schema';

-- Controle: moet 5 opleveren.
select count(*) as kolommen
  from information_schema.columns
 where table_schema = 'public' and column_name = 'koppel_id'
   and table_name in ('clubjes', 'activiteiten', 'nieuws', 'voorzieningen', 'netwerken');
