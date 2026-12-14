/* Treintje dat langs de onderrand van het panorama rijdt (idee Gio, 09-12).
   De ramen zijn doorzichtig, zodat je door de trein het onderste stuk van het
   landschap ziet; het witte tekstblok van de hero ligt ervóór.
   Op elk karretje staat een willekeurige activiteit, bewonersinitiatief of
   voorziening uit het CMS; het dakbordje krijgt de kleur van de categorie.
   Rijdt standaard van links naar rechts, tegen het landschap in (feedback 14-12),
   wacht even en komt dan met nieuwe karretjes terug.
   Snelheid, richting, pauze en het vosje stel je in bovenaan home-panorama.js
   (window.TIB_PANO) of met ?afstellen=1 achter het adres.
   Live sinds 14-12-2026; proefversie: ideeen/panorama-scheveningen/trein.js */
(function () {
  var BEELD = '/public/panorama/treintje.webp';   // ramen en cockpit doorzichtig
  var VOS = '/public/panorama/vosje.webp';
  // Het voorraam van de cockpit, in beeldpunten; het vosje zit erachter.
  var COCKPIT = { x: [262, 356], y: [40, 140] };
  var BEELD_B = 2145, BEELD_H = 316;              // maat van het plaatje
  // Zo ver steekt de trein boven de rand van het panorama uit (deel van zijn hoogte):
  // de onderkant van de ramen valt dan net op de rand, de bak en wielen op het wit.
  var BOVEN_RAND = 0.56;
  // Plaats van de bordjes in het plaatje, in beeldpunten (gemeten op treintje.webp).
  var KARREN = [
    { dak: [521, 842],   zij: [567, 798] },
    { dak: [940, 1260],  zij: [986, 1217] },
    { dak: [1357, 1678], zij: [1404, 1634] },
    { dak: [1775, 2097], zij: [1822, 2053] }
  ];
  var DAK_Y = [18, 42], ZIJ_Y = [191, 239];
  // Instellingen staan in window.TIB_PANO (home-panorama.js); dit zijn de terugvalwaarden.
  function I(deel) { return (window.TIB_PANO && window.TIB_PANO[deel]) || {}; }
  function getal(w, standaard) { var n = Number(w); return w === '' || w == null || isNaN(n) ? standaard : n; }
  function snelheid() { return Math.max(10, getal(I('trein').snelheid, 110)); }
  function pauze() { return Math.max(0, getal(I('trein').pauze, 3.5)) * 1000; }
  function naarRechts() { return I('trein').richting !== 'links'; }

  var CAT_KLEUREN = ['#1a73e8', '#8e44d6', '#1faa59', '#f57c00', '#e53935', '#9c7a4a'];
  var VZ_KLEUREN = {
    'Buurtcentra/Welzijn': '#1faa59', 'Gemeentelijke voorzieningen': '#1a73e8', 'Horeca': '#d35400',
    'Kerk/Religie': '#8e44d6', 'Muziek': '#c2185b', 'Scholen': '#2f6db5', 'Sport': '#00897b',
    'Winkels': '#f57c00', 'Zorg': '#e53935', 'Overig': '#7a7363'
  };
  var SOORT_LABEL = { clubje: 'Bewonersinitiatief', activiteit: 'Activiteit', voorziening: 'Voorziening' };

  function pct(v, totaal) { return (100 * v / totaal).toFixed(3) + '%'; }

  var css = document.createElement('style');
  css.textContent = [
    /* nul hoog, direct onder het panorama; de baan hangt er half boven, half onder */
    '.tibtrein { position: relative; height: 0; z-index: 3; }',
    '.tibtrein-baan { position: absolute; left: 0; right: 0; overflow: hidden; box-sizing: content-box; padding-bottom: 14px;',
    '  top: calc(var(--tw) * ' + (BEELD_H / BEELD_B * -BOVEN_RAND).toFixed(4) + '); height: calc(var(--tw) * ' + (BEELD_H / BEELD_B).toFixed(4) + '); }',
    /* het witte blok (hero-tekst) ligt boven de trein; klikken gaat door de lege delen heen */
    'section.hero .hero-grid { pointer-events: none; }',
    'section.hero .hero-grid > * { pointer-events: auto; }',
    /* minder lange witte waas onderaan het beeld, anders zie je door de ramen vooral wit */
    '@media (min-width: 901px) { section.hero > .tibpano::after { height: 36px !important; } }',
    /* telefoon/smal: het tekstblok is dan schermbreed en zou de trein bedekken,
       dus daar rijdt hij in een eigen strook onder de hero (zoals eerst) */
    '@media (max-width: 900px) { .tibtrein { height: auto; background: #fff; padding: 8px 0 26px; }',
    '  .tibtrein-baan { position: relative; top: auto; } }',
    '.tibtrein-trein { position: absolute; left: 0; top: 0; width: var(--tw); container-type: inline-size; will-change: transform; }',
    '.tibtrein-trein > img { position: relative; z-index: 1; display: block; width: 100%; height: auto; pointer-events: none; user-select: none; }',
    /* vosje in de cockpit: zit achter het raam en komt af en toe omhoog */
    '.tibtrein-vos { position: absolute; z-index: 0; overflow: hidden; pointer-events: none; }',
    '.tibtrein-vos img { position: absolute; left: 6%; bottom: 0; width: 88%; height: auto; transform: translateY(105%);',
    '  transition: transform .7s cubic-bezier(.3, 1.4, .5, 1); }',
    '.tibtrein-vos.kijkt img { transform: translateY(6%); }',
    '.tibtrein-vos.kijkt.knik img { transform: translateY(6%) rotate(-7deg); transition-duration: .5s; }',
    /* naar rechts rijden: plaatje en vosje gespiegeld (cockpit vooraan rechts), de bordjes niet */
    '.tibtrein-trein.spiegel > img, .tibtrein-trein.spiegel .tibtrein-vos { transform: scaleX(-1); }',
    /* zachte schaduw onder de wielen */
    '.tibtrein-trein::after { content: ""; position: absolute; left: 1%; right: 1%; bottom: -1.2%; height: 3.5%; z-index: -1;',
    '  background: radial-gradient(closest-side, rgba(20,30,40,.18), rgba(20,30,40,0)); }',
    '.tibtrein-dak { position: absolute; z-index: 2; border-radius: 0.25cqw; transition: background-color .3s; }',
    '.tibtrein-zij { position: absolute; z-index: 2; display: flex; align-items: center; justify-content: center; text-align: center;',
    '  padding: 0 0.5cqw; border-radius: 0.3cqw; color: #1d2530; text-decoration: none; overflow: hidden;',
    '  font-family: "Source Sans 3", system-ui, sans-serif; font-weight: 700; line-height: 1.12; letter-spacing: -.005em; }',
    '.tibtrein-zij span { display: block; overflow-wrap: anywhere; hyphens: auto; }',
    '.tibtrein-zij:hover, .tibtrein-zij:focus-visible { background: rgba(255,255,255,.85); text-decoration: underline; outline: none;',
    '  box-shadow: 0 0 0 0.25cqw var(--kleur, #2d7f7b); }',
    '.tibtrein-trein:hover .tibtrein-zij { cursor: pointer; }',
    '@media (prefers-reduced-motion: reduce) { .tibtrein-baan { overflow-x: auto; } .tibtrein-vos img { transition: none; } }'
  ].join('\n');

  var vak = document.createElement('div');
  vak.className = 'tibtrein';
  vak.setAttribute('aria-label', 'Treintje met activiteiten, bewonersinitiatieven en voorzieningen');
  var baan = document.createElement('div'); baan.className = 'tibtrein-baan';
  var trein = document.createElement('div'); trein.className = 'tibtrein-trein';
  var img = document.createElement('img'); img.src = BEELD; img.alt = ''; img.decoding = 'async';
  trein.appendChild(img);
  var vos = document.createElement('div'); vos.className = 'tibtrein-vos';
  vos.style.top = pct(COCKPIT.y[0], BEELD_H); vos.style.height = pct(COCKPIT.y[1] - COCKPIT.y[0], BEELD_H);
  var vosImg = document.createElement('img'); vosImg.src = VOS; vosImg.alt = ''; vosImg.decoding = 'async';
  vos.appendChild(vosImg); trein.appendChild(vos);
  var daken = [], zijkanten = [];
  KARREN.forEach(function (k) {
    var dak = document.createElement('div'); dak.className = 'tibtrein-dak';
    // iets ruimer dan het crème vlak, zodat er geen randje crème doorheen komt
    dak.style.top = pct(DAK_Y[0] - 3, BEELD_H); dak.style.height = pct(DAK_Y[1] - DAK_Y[0] + 6, BEELD_H);
    var zij = document.createElement('a'); zij.className = 'tibtrein-zij';
    zij.style.top = pct(ZIJ_Y[0], BEELD_H); zij.style.height = pct(ZIJ_Y[1] - ZIJ_Y[0], BEELD_H);
    zij.appendChild(document.createElement('span'));
    trein.appendChild(dak); trein.appendChild(zij);
    daken.push(dak); zijkanten.push(zij);
  });
  baan.appendChild(trein); vak.appendChild(baan);

  // Links en breedte in het plaatje; bij spiegelen gerekend vanaf de andere kant.
  var gespiegeld = null;
  function zetX(el, x0, x1, ruim) {
    ruim = ruim || 0;
    var links = gespiegeld ? BEELD_B - x1 : x0;
    el.style.left = pct(links - ruim, BEELD_B); el.style.width = pct(x1 - x0 + 2 * ruim, BEELD_B);
  }
  function legUit(spiegel) {
    if (gespiegeld === spiegel) return;
    gespiegeld = spiegel;
    trein.classList.toggle('spiegel', spiegel);
    zetX(vos, COCKPIT.x[0], COCKPIT.x[1]);
    KARREN.forEach(function (k, i) {
      zetX(daken[i], k.dak[0], k.dak[1], 3);   // iets ruimer dan het crème vlak
      zetX(zijkanten[i], k.zij[0], k.zij[1]);
    });
  }
  legUit(naarRechts());

  /* ── Gegevens uit het CMS ── */
  var pot = { activiteit: [], clubje: [], voorziening: [] };
  function laad() {
    var sb = window._tibSupabase;
    if (!sb) return Promise.reject('geen supabase');
    return Promise.all([
      sb.from('categorieen').select('*').order('volgorde', { ascending: true, nullsFirst: false }),
      sb.from('voorziening_soorten').select('*'),
      sb.from('activiteiten').select('id,naam,categorie,status'),
      sb.from('clubjes').select('id,naam,categorie,status'),
      sb.from('voorzieningen').select('id,naam,soort,zichtbaar')
    ]).then(function (r) {
      var catKleur = {};
      (r[0].data || []).forEach(function (c, i) {
        catKleur[String(c.naam || '').toLowerCase().trim()] = c.kleur || CAT_KLEUREN[i % CAT_KLEUREN.length];
      });
      var vzKleur = {};
      Object.keys(VZ_KLEUREN).forEach(function (k) { vzKleur[k] = VZ_KLEUREN[k]; });
      (r[1].data || []).forEach(function (s) { if (s.naam) vzKleur[s.naam] = s.kleur || '#7a7363'; });
      function kleurCat(naam) { return catKleur[String(naam || '').toLowerCase().trim()] || CAT_KLEUREN[5]; }

      (r[2].data || []).forEach(function (a) {
        if (a.status === 'Gepubliceerd' && a.naam) pot.activiteit.push({ soort: 'activiteit', id: a.id, naam: a.naam, cat: a.categorie || 'Overig', kleur: kleurCat(a.categorie) });
      });
      (r[3].data || []).forEach(function (c) {
        if (c.status === 'Gepubliceerd' && c.naam) pot.clubje.push({ soort: 'clubje', id: c.id, naam: c.naam, cat: c.categorie || 'Overig', kleur: kleurCat(c.categorie) });
      });
      (r[4].data || []).forEach(function (v) {
        if (v.zichtbaar && v.naam) pot.voorziening.push({ soort: 'voorziening', id: v.id, naam: v.naam, cat: v.soort || 'Overig', kleur: vzKleur[v.soort] || '#7a7363' });
      });
    });
  }

  // Vier willekeurige items: per karretje eerst een willekeurige soort, dan een
  // willekeurig item daaruit, zodat de vele voorzieningen niet alles overnemen.
  var vorige = {};
  function kies() {
    var soorten = Object.keys(pot).filter(function (s) { return pot[s].length; });
    var gekozen = [], gebruikt = {};
    for (var n = 0; n < 4 && soorten.length; n++) {
      for (var poging = 0; poging < 30; poging++) {
        var s = soorten[Math.floor(Math.random() * soorten.length)];
        var it = pot[s][Math.floor(Math.random() * pot[s].length)];
        var sleutel = s + it.id;
        if (gebruikt[sleutel]) continue;
        if (vorige[sleutel] && poging < 20) continue;   // liefst niet hetzelfde als vorig rondje
        gebruikt[sleutel] = 1; gekozen.push(it); break;
      }
    }
    vorige = gebruikt;
    return gekozen;
  }

  // Tekst zo groot mogelijk, maar binnen het bordje (max. twee regels).
  function pas(zij) {
    var span = zij.firstChild;
    var h = zij.clientHeight, w = zij.clientWidth;
    if (!h || !w) return;
    var grootte = h * 0.46;
    span.style.fontSize = grootte + 'px';
    while (grootte > 7 && (span.scrollHeight > h * 0.98 || span.scrollWidth > w)) {
      grootte -= 0.5; span.style.fontSize = grootte + 'px';
    }
  }

  function vul() {
    var items = kies();
    zijkanten.forEach(function (zij, i) {
      var it = items[i];
      if (!it) { zij.style.visibility = 'hidden'; daken[i].style.backgroundColor = ''; return; }
      zij.style.visibility = '';
      zij.firstChild.textContent = it.naam;
      zij.href = '?pagina=' + it.soort + '&id=' + encodeURIComponent(it.id);
      zij.title = SOORT_LABEL[it.soort] + ' · ' + it.cat;
      zij.setAttribute('aria-label', SOORT_LABEL[it.soort] + ': ' + it.naam + ' (' + it.cat + ')');
      zij.style.setProperty('--kleur', it.kleur);
      daken[i].style.backgroundColor = it.kleur;
      pas(zij);
    });
  }

  /* ── Rijden ── */
  var stil = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rit = null, wacht = null, zichtbaar = true, opTrein = false;
  function treinBreedte() {
    var b = vak.clientWidth || window.innerWidth;
    return Math.round(Math.min(1400, Math.max(1100, b * 0.9)));
  }
  function zetMaat() { vak.style.setProperty('--tw', treinBreedte() + 'px'); }

  function rijd() {
    clearTimeout(wacht);
    var rechts = naarRechts();
    legUit(rechts);
    zetMaat(); vul();
    if (stil) { trein.style.transform = 'translateX(' + Math.max(0, (vak.clientWidth - treinBreedte()) / 2) + 'px)'; vos.classList.add('kijkt'); return; }
    var w = treinBreedte(), bw = vak.clientWidth;
    var van = rechts ? -w : bw, naar = rechts ? bw : -w;
    rit = trein.animate(
      [{ transform: 'translateX(' + van + 'px)' }, { transform: 'translateX(' + naar + 'px)' }],
      { duration: Math.abs(naar - van) / snelheid() * 1000, easing: 'linear', fill: 'both' }
    );
    if (!zichtbaar || (opTrein && I('trein').stopOpMuis !== false)) rit.pause();
    rit.onfinish = function () { wacht = setTimeout(rijd, pauze()); };
    planVos();
  }
  // voor het afstelpaneel: meteen opnieuw beginnen met de nieuwe instellingen
  window.__tibTrein = { herstart: function () { if (rit) { rit.onfinish = null; rit.cancel(); } if (gestart) rijd(); } };

  /* ── Vosje in de cockpit (idee Gio, 14-12; spannender gemaakt 14-12) ──
     De cockpit moet eerst vrij in beeld zijn: helemaal rechts van het witte
     vlak ("Ken je buurt, voel je thuis") en helemaal binnen de baan. Rijdt de
     trein naar rechts, dan komt hij dus eerst onder dat vlak vandaan. Daarna
     wacht het vosje even (vosje.wacht), komt omhoog, knikt, en zakt na
     vosje.duur weer weg — of eerder als de cockpit bijna uit het vrije stuk
     rijdt. Op de telefoon ligt het vlak niet over de trein; dan telt de hele
     baan. Hoe vaak: vosje.hoeVaak (elke zoveelste rit) en vosje.kans.
     Tijd telt alleen zolang de trein rijdt (niet als hij onder de muis stilstaat). */
  var vosFase = 0, vosTijd = 0, vosKnik = null, ritTeller = 0, vosDezeRit = true;   // fase 0 = wacht, 1 = boven, 2 = klaar
  function planVos() {
    ritTeller++;
    var v = I('vosje');
    var n = Math.max(1, Math.round(getal(v.hoeVaak, 1)));
    vosDezeRit = (ritTeller - 1) % n === 0 && Math.random() < getal(v.kans, 1);
    vosFase = 0; vosTijd = 0; vosNaarBeneden();
  }
  function vosNaarBeneden() { clearTimeout(vosKnik); vos.classList.remove('kijkt', 'knik'); }
  function kaartRand(baanRect) {
    var kaart = document.querySelector('section.hero .hero-grid > div:first-child');
    if (!kaart) return baanRect.left;
    var k = kaart.getBoundingClientRect();
    var overlapt = k.bottom > baanRect.top + 10 && k.top < baanRect.bottom && k.width > 0;
    return overlapt ? k.right : baanRect.left;
  }
  window.__tibVos = function () { vos.classList.toggle('kijkt'); };   // voor het testen
  var TIK = 100;
  setInterval(function () {
    if (stil || !rit || rit.playState !== 'running' || vosFase === 2 || !vosDezeRit) return;
    var t = trein.getBoundingClientRect(), b = baan.getBoundingClientRect();
    if (!t.width) return;
    var x0 = gespiegeld ? BEELD_B - COCKPIT.x[1] : COCKPIT.x[0];
    var cx = t.left + t.width * x0 / BEELD_B;
    var cw = t.width * (COCKPIT.x[1] - COCKPIT.x[0]) / BEELD_B;
    var grens = kaartRand(b);
    var vrij = cx > grens + 10 && cx + cw < b.right - 10;
    // Het zakken duurt even en de trein rijdt door; daarom ruim op tijd.
    var marge = Math.min(110, b.width * 0.12);   // smal scherm: kleinere marge, anders is hij er maar heel even
    var bijnaWeg = gespiegeld ? (cx + cw > b.right - marge) : (cx < grens + marge);
    var v = I('vosje');
    if (vosFase === 0) {
      if (bijnaWeg) { vosFase = 2; return; }          // geen tijd meer deze rit
      if (!vrij) return;
      vosTijd += TIK;
      if (vosTijd >= getal(v.wacht, 0.8) * 1000) {
        vosFase = 1; vosTijd = 0;
        vos.classList.add('kijkt');
        vosKnik = setTimeout(function () {
          vos.classList.add('knik');
          vosKnik = setTimeout(function () { vos.classList.remove('knik'); }, 800);
        }, 1200);
      }
    } else if (vosFase === 1) {
      vosTijd += TIK;
      if (bijnaWeg || vosTijd >= getal(v.duur, 2.5) * 1000) { vosFase = 2; vosNaarBeneden(); }
    }
  }, TIK);
  // Stilstaan zolang je met de muis of het toetsenbord op het treintje zit,
  // zodat je rustig kunt klikken; en niet rijden als hij buiten beeld is.
  function bijwerken() {
    var stop = opTrein && I('trein').stopOpMuis !== false;
    if (rit && rit.playState !== 'finished') { if (zichtbaar && !stop) rit.play(); else rit.pause(); }
    // het landschap houdt ook even in, anders lijkt de stilstaande trein achteruit te rijden
    if (window.__pano && window.__pano.houdVast) window.__pano.houdVast(stop);
  }
  trein.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { opTrein = true; bijwerken(); } });
  trein.addEventListener('pointerleave', function () { opTrein = false; bijwerken(); });
  trein.addEventListener('focusin', function () { opTrein = true; bijwerken(); });
  trein.addEventListener('focusout', function () { opTrein = false; bijwerken(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { zichtbaar = e[0].isIntersecting; bijwerken(); }).observe(baan);
  }
  window.addEventListener('resize', function () { zetMaat(); zijkanten.forEach(pas); });

  var SMAL = window.matchMedia('(max-width: 900px)');
  var gestart = false;
  function start() {
    if (gestart) return; gestart = true;
    laad().then(function () {
      if (!pot.activiteit.length && !pot.clubje.length && !pot.voorziening.length) { vak.style.display = 'none'; return; }
      if (img.complete) rijd(); else img.onload = rijd;
    }, function () { vak.style.display = 'none'; });
  }

  // De pagina bouwt zichzelf na het laden opnieuw op; daarom steeds terugzetten.
  function plaats() {
    if (!document.head.contains(css)) document.head.appendChild(css);
    var pano = document.querySelector('.tibpano'), hero = document.querySelector('section.hero');
    if (!pano || !hero) return;             // alleen op de homepage
    var na = SMAL.matches ? hero : pano;    // breed: direct onder het panorama; smal: onder de hero
    if (na.nextSibling !== vak) na.parentNode.insertBefore(vak, na.nextSibling);
    if (window._tibSupabase) start();
  }
  setInterval(plaats, 400);
  plaats();
})();
