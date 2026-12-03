  -- Website-veld bij bewonersinitiatieven en activiteiten
  -- (bevinding schoonvader, 03-12-2026).
  -- Mag vóór of na de push gedraaid worden: het CMS kijkt zelf of de kolom
  -- bestaat. Zolang hij er niet is, staat het veld niet in het formulier.
  -- Alleen een kolom erbij; er verdwijnt niets.
  alter table public.clubjes      add column if not exists website text;
  alter table public.activiteiten add column if not exists website text;
  -- Laat Supabase de nieuwe kolommen meteen kennen:
  notify pgrst, 'reload schema';
