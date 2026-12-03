-- Lege wijk invullen met de standaardwijk (03-12-2026, akkoord Giovanny).
-- Raakt alleen items zonder wijk (leeg of niets ingevuld); er verdwijnt niets.
-- Op 03-12: 6 activiteiten (o.a. "Warme lunch"), 0 bewonersinitiatieven.

update public.activiteiten
   set wijk = 'Scheveningen - Noord'
 where wijk is null or trim(wijk) = '';

update public.clubjes
   set wijk = 'Scheveningen - Noord'
 where wijk is null or trim(wijk) = '';

-- Controle: zo staan de wijken er nu bij.
select 'clubjes' as tabel, coalesce(nullif(wijk, ''), '(leeg)') as wijk, count(*) as aantal
  from public.clubjes group by 2
union all
select 'activiteiten', coalesce(nullif(wijk, ''), '(leeg)'), count(*)
  from public.activiteiten group by 2
order by 1, 2;
