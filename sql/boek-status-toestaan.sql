-- Bestelstatus van het boek: ook "betaald" toestaan (04-12-2026).
-- De database stond "betaald" niet toe, terwijl het CMS die keuze wel biedt.
-- Daardoor bleef een betaalde bestelling op "nieuw" staan en verscheen de
-- knop "Markeer als verzonden" nooit. Hiermee mogen precies de vier waarden
-- die het CMS kent. Er verdwijnt niets; alle bestaande bestellingen staan op
-- "nieuw" (gezien 04-12) en blijven dat.

alter table public.boek_bestellingen drop constraint if exists boek_bestellingen_status_check;
alter table public.boek_bestellingen add constraint boek_bestellingen_status_check
  check (status in ('nieuw', 'betaald', 'verzonden', 'geannuleerd'));

-- De proefbestelling van 04-12 die al online betaald is, alsnog op "betaald"
-- (dat had de server zelf gedaan als het mocht).
update public.boek_bestellingen
   set status = 'betaald'
 where status = 'nieuw' and betaalstatus = 'betaald';

-- Controle:
select status, betaalstatus, count(*) from public.boek_bestellingen group by 1, 2 order by 1, 2;
