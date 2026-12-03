-- Icoon "gamen" heet nu "spellen" (bevinding schoonvader, 03-12-2026).
-- Pas draaien NA de push: het nieuwe icoon staat dan op
-- https://www.thuisindebuurt.nl/iconen/spellen.png
-- Raakt nu 1 item: Schaakclub RSC-Belgisch Park (activiteiten).
update activiteiten set icoon_label = 'spellen', icoon_url = 'https://www.thuisindebuurt.nl/iconen/spellen.png'
 where icoon_url like '%/icons/gamen.png';
update clubjes set icoon_label = 'spellen', icoon_url = 'https://www.thuisindebuurt.nl/iconen/spellen.png'
 where icoon_url like '%/icons/gamen.png';
