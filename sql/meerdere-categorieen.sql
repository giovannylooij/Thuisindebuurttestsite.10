-- Een item in meerdere categorieën (bevinding schoonvader, 07-12-2026).
-- De bestaande kolom "categorie" blijft de hoofdcategorie: die bepaalt de
-- kleur en het label. In "extra_categorieen" staan de categorieën waarin het
-- item óók moet verschijnen, bijvoorbeeld schaken: hoofdcategorie Spel, extra
-- Ontmoeting/Sociaal. Evenementen werken zo ook: extra categorie
-- "Evenement/Festival".
-- Alleen een kolom erbij (standaard leeg); er wordt niets gewijzigd of verwijderd.
-- Gedraaid door Giovanny op 07-12-2026 (controle gaf 2).

alter table public.clubjes      add column if not exists extra_categorieen text[] not null default '{}';
alter table public.activiteiten add column if not exists extra_categorieen text[] not null default '{}';

notify pgrst, 'reload schema';

-- Controle: moet 2 opleveren.
select count(*) as kolommen
  from information_schema.columns
 where table_schema = 'public' and column_name = 'extra_categorieen'
   and table_name in ('clubjes', 'activiteiten');
