-- Betaalde aanmelding ook voor bewonersinitiatieven (04-12-2026).
-- Dezelfde kolommen als bij activiteiten (sql/betaalde_activiteiten.sql en
-- sql/betaalde_activiteiten_vragen.sql). De aanmeldingen hebben al een kolom
-- clubje_id, dus daar hoeft niets bij.
-- Alleen kolommen erbij; er wordt niets gewijzigd of verwijderd.
-- Staat "betaald" uit (de standaard), dan blijft alles zoals het was.

alter table public.clubjes add column if not exists betaald          boolean not null default false;
alter table public.clubjes add column if not exists prijs            numeric(8,2);
alter table public.clubjes add column if not exists servicekosten    numeric(8,2) not null default 0;
alter table public.clubjes add column if not exists max_personen     integer not null default 1;
alter table public.clubjes add column if not exists plekken          integer;
alter table public.clubjes add column if not exists aanmelden_tot    date;
alter table public.clubjes add column if not exists vraag_dieet      boolean not null default true;
alter table public.clubjes add column if not exists vraag_adres      boolean not null default false;
alter table public.clubjes add column if not exists vraag_telefoon   boolean not null default false;
alter table public.clubjes add column if not exists vraag_opmerking  boolean not null default true;
alter table public.clubjes add column if not exists betaalmethodes   text not null default 'ideal,creditcard,banktransfer';
alter table public.clubjes add column if not exists extra_vragen     jsonb;

notify pgrst, 'reload schema';

-- Controle: moet 12 opleveren.
select count(*) as nieuwe_kolommen
  from information_schema.columns
 where table_schema = 'public' and table_name = 'clubjes'
   and column_name in ('betaald','prijs','servicekosten','max_personen','plekken','aanmelden_tot',
                       'vraag_dieet','vraag_adres','vraag_telefoon','vraag_opmerking','betaalmethodes','extra_vragen');
