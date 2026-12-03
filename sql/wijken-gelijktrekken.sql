-- Wijknamen gelijktrekken (03-12-2026, akkoord Giovanny).
-- Dezelfde wijk stond in meerdere spellingen in de database; die kwamen
-- allemaal los in de nieuwe wijklijst van het CMS en op de site bij "Wijk".
--
--   'Scheveningen Noord', 'Scheveningen-Noord', 'Scheveingen Noord' -> 'Scheveningen - Noord'
--   'Belgisch Park e.o.', 'Bewoners Belgisch Park'                  -> 'Belgisch Park'
--
-- Alleen de tekst in het veld wijk verandert; er verdwijnt niets.
-- 'Renbaankwartier' blijft zoals het is. Een leeg wijkveld (o.a. "Warme lunch")
-- blijft leeg.
--
-- Gezien op 03-12 (alleen gepubliceerde items zichtbaar via de site):
--   activiteiten: 10x 'Scheveningen Noord', 1x 'Scheveningen-Noord' (Inlooop koffie-ochtend),
--                 1x 'Scheveingen Noord' (Stoelyoga)
--   clubjes:      1x 'Scheveningen-Noord' (Soepgroep), 4x 'Belgisch Park e.o.'
--                 (Wijkborrel, Parklunch, Verhalenclub, Schrijversclub Haagse Levensboeken),
--                 1x 'Bewoners Belgisch Park' (Donderdag koffieclub)

update public.clubjes
   set wijk = 'Scheveningen - Noord'
 where trim(wijk) in ('Scheveningen Noord', 'Scheveningen-Noord', 'Scheveingen Noord');

update public.activiteiten
   set wijk = 'Scheveningen - Noord'
 where trim(wijk) in ('Scheveningen Noord', 'Scheveningen-Noord', 'Scheveingen Noord');

update public.clubjes
   set wijk = 'Belgisch Park'
 where trim(wijk) in ('Belgisch Park e.o.', 'Bewoners Belgisch Park');

update public.activiteiten
   set wijk = 'Belgisch Park'
 where trim(wijk) in ('Belgisch Park e.o.', 'Bewoners Belgisch Park');

-- Controle: zo staan de wijken er nu bij (dit is wat u als uitkomst ziet).
select 'clubjes' as tabel, coalesce(nullif(wijk, ''), '(leeg)') as wijk, count(*) as aantal
  from public.clubjes group by 2
union all
select 'activiteiten', coalesce(nullif(wijk, ''), '(leeg)'), count(*)
  from public.activiteiten group by 2
order by 1, 2;
