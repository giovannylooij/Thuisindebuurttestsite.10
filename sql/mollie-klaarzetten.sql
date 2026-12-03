-- Online betalen klaarzetten (03-12-2026).
-- Alles staat hiermee klaar voor het eigen Mollie-account van Thuis in de
-- Buurt. Er gaat niets aan: dat gebeurt pas met de schakelaar onderaan.
-- Alleen kolommen en één instelling erbij; er verdwijnt niets.

-- 1. Boekbestellingen kunnen online betaald worden (zelfde aanpak als bij
--    de aanmeldingen voor betaalde activiteiten).
alter table public.boek_bestellingen add column if not exists kenmerk           text;
alter table public.boek_bestellingen add column if not exists mollie_id         text;
alter table public.boek_bestellingen add column if not exists betaalstatus      text;
alter table public.boek_bestellingen add column if not exists betaald_op        timestamptz;
alter table public.boek_bestellingen add column if not exists mail_verstuurd_op timestamptz;

alter table public.boek_bestellingen drop constraint if exists boek_bestellingen_betaalstatus_check;
alter table public.boek_bestellingen add constraint boek_bestellingen_betaalstatus_check
  check (betaalstatus is null or betaalstatus in ('open', 'betaald', 'wacht', 'afgebroken', 'mislukt', 'contant'));

create unique index if not exists boek_bestellingen_kenmerk_uniek on public.boek_bestellingen (kenmerk) where kenmerk is not null;
create index if not exists boek_bestellingen_mollie_id on public.boek_bestellingen (mollie_id);

-- 2. Bevestigingsmail: onthouden dat hij verstuurd is, zodat niemand hem
--    twee keer krijgt (Mollie meldt een betaling soms meer dan eens).
alter table public.aanmeldingen add column if not exists mail_verstuurd_op timestamptz;

-- 3. De schakelaar voor online betalen. Staat op 'uit'.
--    AANZETTEN (pas als het eigen Mollie-account en de live sleutel er zijn):
--      update public.pagina_teksten set tekst = 'aan'
--       where pagina = 'instellingen' and sleutel = 'online_betalen';
--    UITZETTEN:
--      update public.pagina_teksten set tekst = 'uit'
--       where pagina = 'instellingen' and sleutel = 'online_betalen';
insert into public.pagina_teksten (pagina, sleutel, tekst)
values ('instellingen', 'online_betalen', 'uit')
on conflict (pagina, sleutel) do nothing;

notify pgrst, 'reload schema';

-- Controle:
select pagina, sleutel, tekst from public.pagina_teksten where pagina = 'instellingen';
