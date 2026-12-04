-- Alleen lezen (04-12-2026): welke statussen staat de database toe bij de
-- inzendschermen van het CMS? Bij de boekbestellingen bleek "betaald" niet
-- toegestaan terwijl het CMS die keuze wel bood. Deze query laat de regels
-- zien, zodat we ze kunnen vergelijken met de keuzes in het CMS.
-- Verandert niets.
select conrelid::regclass as tabel, conname as regel, pg_get_constraintdef(oid) as wat_mag
  from pg_constraint
 where contype = 'c'
   and conrelid::regclass::text in ('aanmeldingen', 'buurtgroep_aanvragen', 'contact_berichten', 'meldingen', 'boek_bestellingen')
 order by 1, 2;
