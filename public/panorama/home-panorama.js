/* Draaiend panorama van Scheveningen bovenaan de homepage (idee Gio, live 14-12-2026).
   Met vliegtuigje (Luxsoft-banner) en tellers onder de hero-tekst.
   Bron en proefversie: ideeen/panorama-scheveningen/proef-home.js */

/* ════════ INSTELLINGEN — hier kun je alles bijstellen ════════
   Snelheden in schermpunten per seconde, tijden in seconden.
   Proberen zonder de code te veranderen: zet ?afstellen=1 achter het adres,
   dan verschijnen er schuifjes (alleen in jouw browser). */
window.TIB_PANO = window.TIB_PANO || {
  panorama: {
    snelheid: 14,          // was 22
    richting: 'links'      // 'links' = het landschap schuift naar links, 'rechts' = naar rechts
  },
  trein: {
    snelheid: 110,
    richting: 'rechts',    // 'rechts' = van links naar rechts (tegen het landschap in), 'links' = andersom
    pauze: 3.5,            // zo lang is het leeg voordat hij terugkomt
    stopOpMuis: true       // stilstaan (trein én landschap) als de muis op de trein staat
  },
  vliegtuig: {
    snelheid: 75,
    pauze: 14,             // zo lang is de lucht leeg tussen twee vluchten
    ondertitel: 'Sites die aandacht trekken.'
  },
  vosje: {
    hoeVaak: 1,            // 1 = elke rit, 2 = om de rit, 3 = elke derde rit ...
    kans: 1,               // 1 = altijd, 0.5 = de helft van die ritten (verrassing)
    wacht: 0.8,            // zo lang na het witte blok (de cockpit is vrij in beeld) komt hij omhoog
    duur: 2.5              // zo lang blijft hij kijken
  }
};

/* Bezoekers kunnen met het tandwieltje onder de pauzeknop een paar dingen
   voor zichzelf kiezen. Dat staat alleen in hun eigen browser (localStorage)
   en verandert niets aan de site voor anderen. */
window.TIB_PANO_EIGEN = (function () {
  var SLEUTEL = 'tib-panorama-eigen';
  var MAG = { panorama: ['snelheid', 'richting'], trein: ['snelheid', 'richting'], vosje: ['hoeVaak', 'kans'] };
  var standaard = JSON.parse(JSON.stringify(window.TIB_PANO));
  function lees() { try { return JSON.parse(localStorage.getItem(SLEUTEL)) || {}; } catch (e) { return {}; } }
  function pasToe(eigen) {
    Object.keys(MAG).forEach(function (deel) {
      MAG[deel].forEach(function (k) {
        var w = eigen[deel] && eigen[deel][k];
        window.TIB_PANO[deel][k] = w !== undefined ? w : standaard[deel][k];
      });
    });
  }
  pasToe(lees());
  return {
    standaard: standaard,
    zet: function (deel, waarden) {
      var eigen = lees(); eigen[deel] = eigen[deel] || {};
      Object.keys(waarden).forEach(function (k) { if (MAG[deel].indexOf(k) !== -1) eigen[deel][k] = waarden[k]; });
      try { localStorage.setItem(SLEUTEL, JSON.stringify(eigen)); } catch (e) {}
      pasToe(eigen);
    },
    herstel: function () { try { localStorage.removeItem(SLEUTEL); } catch (e) {} pasToe({}); }
  };
})();

(function () {
  var MAP = '/public/panorama/';
  function I(deel) { return (window.TIB_PANO && window.TIB_PANO[deel]) || {}; }
  function getal(w, standaard) { var n = Number(w); return w === '' || w == null || isNaN(n) ? standaard : n; }
  var BEELD = MAP + 'panorama-v9.webp';   // v9 'vrijstaand theater' (14-12); panorama.webp = v7
  var variant = 'venster';

  var css = document.createElement('style');
  css.textContent = [
    /* panorama zelf */
    '.tibpano { position: relative; overflow: hidden; background: #cfe6f7; cursor: grab; touch-action: pan-y; }',
    '.tibpano.sleept { cursor: grabbing; }',
    '.tibpano-doek { position: absolute; inset: 0; width: 100%; height: 100%; display: block; opacity: 0; transition: opacity .8s; }',
    '.tibpano.klaar .tibpano-doek { opacity: 1; }',
    '.tibpano-knop { position: absolute; right: 20px; top: 20px; z-index: 3; width: 38px; height: 38px; border-radius: 999px;',
    '  border: 1px solid rgba(255,255,255,.6); background: rgba(29,37,48,.45); color: #fff; display: grid; place-items: center;',
    '  cursor: pointer; backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); transition: background .2s; }',
    '.tibpano-knop:hover { background: rgba(29,37,48,.7); }',
    '.tibpano-knop svg { width: 13px; height: 13px; }',
    '.tibpano-knop:focus-visible { outline: 3px solid #e8792b; outline-offset: 2px; }',
    '.tibpano-tip { position: absolute; right: 68px; top: 27px; z-index: 3; pointer-events: none; font: 500 13px "Source Sans 3", system-ui, sans-serif;',
    '  color: #fff; text-shadow: 0 1px 4px rgba(0,0,0,.55); transition: opacity .8s; white-space: nowrap; }',
    '.tibpano-tip.weg { opacity: 0; }',

    /* ── Variant Venster ── */
    '.pano-venster section.hero { padding: 0 0 56px !important; background: #fff; }',
    '.pano-venster section.hero .hero-bg, .pano-venster section.hero .hero-visual, .pano-venster section.hero .pill-row { display: none !important; }',
    '.pano-venster section.hero > .tibpano { height: clamp(420px, 64vh, 660px); }',
    /* zachte overgang van het beeld naar de witte pagina */
    '.pano-venster section.hero > .tibpano::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 120px; z-index: 2;',
    '  pointer-events: none; background: linear-gradient(rgba(255,255,255,0), #fff); }',
    '.pano-venster section.hero .hero-grid { position: relative; z-index: 4; margin-top: -170px; display: grid !important;',
    '  grid-template-columns: minmax(0, 640px) minmax(0, 1fr) !important; align-items: end; gap: 48px; }',
    '.pano-venster section.hero .hero-grid > div:first-child { background: #fff; border-radius: 22px; padding: 40px 44px 36px;',
    '  box-shadow: 0 1px 2px rgba(20,30,40,.06), 0 18px 48px rgba(20,30,40,.14); }',
    '.pano-venster section.hero .hero-grid h1 { margin-top: 14px; }',
    '.pano-venster section.hero .hero-cta { margin-bottom: 0 !important; }',
    /* de cijfers */
    '.pano-cijfers { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); padding-bottom: 6px; }',
    '.pano-cijfer { padding: 4px 22px; border-left: 1px solid #e7dfd0; }',
    '.pano-cijfer:first-child { border-left: 0; padding-left: 0; }',
    '.pano-cijfer b { display: block; font: 600 44px/1 Lora, Georgia, serif; color: #2d7f7b; letter-spacing: -.01em; }',
    '.pano-cijfer span { display: block; margin-top: 8px; font: 400 15px/1.35 "Source Sans 3", system-ui, sans-serif; color: #4a5563; }',
    '.pano-venster section.hero .hero-scroll-cue-wrap { margin-top: 36px; }',

    /* telefoon en smalle schermen */
    '@media (max-width: 900px) {',
    '  .pano-venster section.hero .hero-grid { grid-template-columns: minmax(0, 1fr) !important; gap: 28px; margin-top: -90px; }',
    '  .pano-cijfers { padding: 0 4px; }',
    '}',
    '@media (max-width: 600px) {',
    '  .pano-venster section.hero > .tibpano { height: 46vh; min-height: 300px; }',
    '  .pano-venster section.hero .hero-grid { margin-top: -64px; }',
    '  .pano-venster section.hero .hero-grid > div:first-child { padding: 26px 22px 24px; border-radius: 18px; }',
    '  .pano-cijfer { padding: 2px 12px; }',
    '  .pano-cijfer b { font-size: 32px; }',
    '  .pano-cijfer span { font-size: 13px; }',
    '  .tibpano-tip { display: none; }',
    '}',

    /* tandwieltje onder de pauzeknop: eigen voorkeuren van de bezoeker */
    '.tibpano-instel { position: absolute; right: 20px; top: 66px; z-index: 3; width: 38px; height: 38px; border-radius: 999px;',
    '  border: 1px solid rgba(255,255,255,.6); background: rgba(29,37,48,.45); color: #fff; display: grid; place-items: center;',
    '  cursor: pointer; backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); transition: background .2s; padding: 0; }',
    '.tibpano-instel:hover, .tibpano-instel[aria-expanded="true"] { background: rgba(29,37,48,.7); }',
    '.tibpano-instel svg { width: 17px; height: 17px; }',
    '.tibpano-instel:focus-visible { outline: 3px solid #e8792b; outline-offset: 2px; }',
    '.tibpano-keuze { position: absolute; right: 68px; top: 20px; z-index: 5; width: 264px; cursor: default; text-align: left;',
    '  background: #fff; color: #1d2530; border-radius: 16px; padding: 16px 16px 12px; box-shadow: 0 18px 48px rgba(20,30,40,.22);',
    '  font: 400 14px/1.35 "Source Sans 3", system-ui, sans-serif; }',
    '.tibpano-keuze[hidden] { display: none; }',
    '.tibpano-keuze h3 { margin: 0 0 2px; font: 600 16px/1.3 Lora, Georgia, serif; }',
    '.tibpano-keuze p { margin: 0 0 10px; font-size: 12.5px; color: #6b7280; }',
    '.tibpano-keuze .rij { margin: 10px 0 0; }',
    '.tibpano-keuze .rij > span { display: block; font-weight: 600; font-size: 13px; margin-bottom: 5px; }',
    '.tibpano-keuze .knoppen { display: flex; gap: 4px; background: #f3efe6; border-radius: 10px; padding: 3px; }',
    '.tibpano-keuze .knoppen button { flex: 1; border: 0; background: transparent; border-radius: 8px; padding: 6px 4px; cursor: pointer;',
    '  font: 500 13px/1.1 "Source Sans 3", system-ui, sans-serif; color: #4a5563; }',
    '.tibpano-keuze .knoppen button[aria-pressed="true"] { background: #fff; color: #1d2530; font-weight: 700; box-shadow: 0 1px 3px rgba(20,30,40,.15); }',
    '.tibpano-keuze .knoppen button:focus-visible { outline: 2px solid #2d7f7b; }',
    '.tibpano-keuze .herstel { margin-top: 12px; border: 0; background: none; padding: 0; color: #2d7f7b; font: 600 13px "Source Sans 3", system-ui, sans-serif; cursor: pointer; text-decoration: underline; }',
    /* telefoon: het panorama is daar te laag, dus als losse kaart bovenin het scherm */
    '@media (max-width: 600px) { .tibpano-keuze { position: fixed; left: 12px; right: auto; top: 84px; bottom: auto; width: min(351px, calc(100vw - 24px)); box-sizing: border-box; z-index: 1000;',
    '  max-height: calc(100vh - 96px); overflow: auto; box-shadow: 0 8px 40px rgba(20,30,40,.3); } }',

    /* vliegtuigje met Luxsoft-sleepbanner door de lucht */
    '.tibvlieg { position: absolute; left: 0; top: 8%; z-index: 2; width: clamp(180px, 22vw, 340px); display: block;',
    '  will-change: transform; border-radius: 10px; }',
    '.tibvlieg { container-type: inline-size; }',
    '.tibvlieg-dein { position: relative; animation: tibvlieg-dein 4.6s ease-in-out infinite; }',
    '.tibvlieg img { display: block; width: 100%; height: auto; pointer-events: none; user-select: none;',
    '  filter: drop-shadow(0 8px 10px rgba(20,40,70,.16)); }',
    /* ondertitel onder de banner (wat je bij Luxsoft haalt) */
    '.tibvlieg-tekst { position: absolute; left: 75.5%; top: 86%; transform: translateX(-50%); white-space: nowrap;',
    '  font: 600 clamp(10px, 4cqw, 14px)/1.2 "Source Sans 3", system-ui, sans-serif; color: #14233a; letter-spacing: .005em;',
    '  background: rgba(255,255,255,.88); padding: .25em .7em; border-radius: 999px; box-shadow: 0 2px 8px rgba(20,40,70,.12); }',
    '.tibvlieg-tekst:empty { display: none; }',
    '@keyframes tibvlieg-dein { 0%, 100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-7px) rotate(-.7deg); } }',
    '.tibvlieg:focus-visible { outline: 3px solid #e8792b; outline-offset: 4px; }',
    '@media (max-width: 600px) { .tibvlieg { top: 15%; width: 160px; } }',
    '@media (prefers-reduced-motion: reduce) { .tibvlieg-dein { animation: none; } }',
  ].join('\n');

  // Cijfers overnemen uit de bestaande pillen ("✦ 8 actieve bewonersinitiatieven"),
  // zodat ze dezelfde getallen uit de database tonen.
  var cijfers = document.createElement('div');
  cijfers.className = 'pano-cijfers';
  var cijferTekst = '';
  // "4 vaste partners" eruit; daarvoor in de plaats het aantal zichtbare
  // voorzieningen uit het CMS (idee Gio, 14-12).
  var vzAantal = null, vzGevraagd = false;
  function vraagVoorzieningen() {
    if (vzGevraagd || !window._tibSupabase) return;
    vzGevraagd = true;
    window._tibSupabase.from('voorzieningen').select('id', { count: 'exact', head: true }).eq('zichtbaar', true)
      .then(function (r) { if (r && typeof r.count === 'number') vzAantal = r.count; }, function () {});
  }
  function werkCijfersBij(hero) {
    vraagVoorzieningen();
    var pillen = Array.prototype.filter.call(hero.querySelectorAll('.pill-row .pill'), function (p) {
      return !/partner/i.test(p.textContent);
    });
    var tekst = pillen.map(function (p) { return p.textContent; }).join('|') + '|vz' + vzAantal;
    if (!pillen.length || tekst === cijferTekst) return;
    cijferTekst = tekst;
    cijfers.innerHTML = '';
    function cijfer(getal, wat) {
      var d = document.createElement('div'); d.className = 'pano-cijfer';
      var b = document.createElement('b'); b.textContent = getal;
      var s = document.createElement('span'); s.textContent = wat;
      d.appendChild(b); d.appendChild(s); cijfers.appendChild(d);
    }
    pillen.forEach(function (p) {
      var t = p.textContent.replace(/[✦*]/g, '').trim();
      var m = t.match(/^(\d+)\s+(.*)$/);
      cijfer(m ? m[1] : '', m ? m[2] : t);
    });
    if (vzAantal !== null) cijfer(String(vzAantal), 'voorzieningen in de buurt');
  }

  /* ── Vliegtuigje met de Luxsoft-banner (idee Gio, 14-12) ──
     Vliegt af en toe van rechts naar links door de lucht. Klikken gaat naar
     luxsoft.nl in een nieuw tabblad. Staat stil als je er met de muis op
     staat, als het panorama gepauzeerd is, of als iemand minder beweging wil. */
  var vlieg = document.createElement('a');
  vlieg.className = 'tibvlieg';
  vlieg.href = 'https://luxsoft.nl';
  vlieg.target = '_blank';
  vlieg.rel = 'noopener';
  vlieg.setAttribute('aria-label', 'Luxsoft, maker van deze website (opent in een nieuw tabblad)');
  vlieg.title = 'Luxsoft';
  vlieg.style.transform = 'translateX(-3000px)';   // buiten beeld tot de eerste vlucht
  var vliegImg = document.createElement('img');
  vliegImg.src = MAP + 'vliegtuig-luxsoft.webp'; vliegImg.alt = ''; vliegImg.decoding = 'async';
  var vliegDein = document.createElement('div'); vliegDein.className = 'tibvlieg-dein';
  var vliegTekst = document.createElement('span'); vliegTekst.className = 'tibvlieg-tekst';
  vliegDein.appendChild(vliegImg); vliegDein.appendChild(vliegTekst);
  vlieg.appendChild(vliegDein);
  function zetOndertitel() {
    var t = String(I('vliegtuig').ondertitel || '').trim();
    if (vliegTekst.textContent !== t) vliegTekst.textContent = t;
    vlieg.setAttribute('aria-label', 'Luxsoft' + (t ? ' — ' + t : '') + ' Maker van deze website (opent in een nieuw tabblad)');
  }
  zetOndertitel();
  // niet het slepen van het panorama starten als je op het vliegtuig klikt
  vlieg.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  var vliegRit = null, vliegWacht = null, opVlieg = false;
  var stilVoorkeur = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function vliegen() {
    clearTimeout(vliegWacht);
    var pano = vlieg.parentNode;
    if (!pano) { vliegWacht = setTimeout(vliegen, 1000); return; }
    zetOndertitel();
    var bw = pano.clientWidth, vw = vlieg.offsetWidth || 400;
    var snel = Math.max(5, getal(I('vliegtuig').snelheid, 75));
    if (stilVoorkeur) { vlieg.style.transform = 'translateX(' + Math.max(0, bw - vw - 90) + 'px)'; return; }
    vliegRit = vlieg.animate(
      [{ transform: 'translateX(' + bw + 'px)' }, { transform: 'translateX(' + (-vw - 20) + 'px)' }],
      { duration: (bw + vw + 20) / snel * 1000, easing: 'linear', fill: 'both' }
    );
    vliegRit.onfinish = function () { vliegWacht = setTimeout(vliegen, Math.max(0, getal(I('vliegtuig').pauze, 14)) * 1000); };
    vliegBijwerken();
  }
  function vliegBijwerken() {
    if (!vliegRit || vliegRit.playState === 'finished') return;
    var pano = window.__pano;
    var mag = !opVlieg && !(pano && pano.speelt === false) && !document.hidden;
    if (mag && vliegRit.playState === 'paused') vliegRit.play();
    else if (!mag && vliegRit.playState === 'running') vliegRit.pause();
  }
  vlieg.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { opVlieg = true; vliegBijwerken(); } });
  vlieg.addEventListener('pointerleave', function () { opVlieg = false; vliegBijwerken(); });
  vlieg.addEventListener('focus', function () { opVlieg = true; vliegBijwerken(); });
  vlieg.addEventListener('blur', function () { opVlieg = false; vliegBijwerken(); });
  var vliegGestart = false;

  /* ── Tandwieltje: eigen voorkeuren (alleen voor deze bezoeker) ── */
  var instelKnop = document.createElement('button');
  instelKnop.type = 'button'; instelKnop.className = 'tibpano-instel';
  instelKnop.setAttribute('aria-label', 'Beweging instellen'); instelKnop.title = 'Beweging instellen';
  instelKnop.setAttribute('aria-expanded', 'false');
  instelKnop.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';
  var keuze = document.createElement('div');
  keuze.className = 'tibpano-keuze'; keuze.hidden = true;
  keuze.setAttribute('role', 'group'); keuze.setAttribute('aria-label', 'Beweging instellen');
  keuze.innerHTML = '<h3>Zelf instellen</h3><p>Alleen voor jou, in deze browser.</p>';
  ['pointerdown', 'wheel'].forEach(function (t) {
    instelKnop.addEventListener(t, function (e) { e.stopPropagation(); });
    keuze.addEventListener(t, function (e) { e.stopPropagation(); });
  });
  // [kop, deel, opties: [label, waarden]]
  var KEUZES = [
    ['Landschap', 'panorama', [['Langzaam', { snelheid: 8 }], ['Normaal', { snelheid: null }], ['Snel', { snelheid: 24 }]]],
    ['Landschap draait naar', 'panorama', [['← Links', { richting: 'links' }], ['Rechts →', { richting: 'rechts' }]]],
    ['Treintje', 'trein', [['Langzaam', { snelheid: 70 }], ['Normaal', { snelheid: null }], ['Snel', { snelheid: 170 }]]],
    ['Treintje rijdt naar', 'trein', [['← Links', { richting: 'links' }], ['Rechts →', { richting: 'rechts' }]]],
    ['Vosje', 'vosje', [['Elke rit', { hoeVaak: 1, kans: 1 }], ['Af en toe', { hoeVaak: 2, kans: 1 }], ['Verrassing', { hoeVaak: 1, kans: 0.3 }]]]
  ];
  var keuzeKnoppen = [];
  function waarde(deel, k, w) { return w === null ? window.TIB_PANO_EIGEN.standaard[deel][k] : w; }
  function isGekozen(deel, waarden) {
    return Object.keys(waarden).every(function (k) { return String(window.TIB_PANO[deel][k]) === String(waarde(deel, k, waarden[k])); });
  }
  function toonKeuzes() {
    keuzeKnoppen.forEach(function (b) { b.el.setAttribute('aria-pressed', isGekozen(b.deel, b.waarden) ? 'true' : 'false'); });
  }
  function werkBewegingBij(deel) {
    var o = window.TIB_PANO;
    if (deel === 'panorama' && window.__pano && window.__pano.instel) {
      window.__pano.instel({ snelheid: getal(o.panorama.snelheid, 14), richting: o.panorama.richting === 'rechts' ? -1 : 1 });
    }
    if (deel === 'trein' && window.__tibTrein) window.__tibTrein.herstart();
  }
  KEUZES.forEach(function (rij) {
    var deel = rij[1], blok = document.createElement('div'); blok.className = 'rij';
    var kop = document.createElement('span'); kop.textContent = rij[0]; blok.appendChild(kop);
    var groep = document.createElement('div'); groep.className = 'knoppen'; blok.appendChild(groep);
    rij[2].forEach(function (opt) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = opt[0];
      b.setAttribute('aria-label', rij[0] + ': ' + opt[0].replace(/[←→]/g, '').trim());
      b.addEventListener('click', function () {
        var w = {}; Object.keys(opt[1]).forEach(function (k) { w[k] = waarde(deel, k, opt[1][k]); });
        window.TIB_PANO_EIGEN.zet(deel, w);
        toonKeuzes(); werkBewegingBij(deel);
      });
      groep.appendChild(b); keuzeKnoppen.push({ el: b, deel: deel, waarden: opt[1] });
    });
    keuze.appendChild(blok);
  });
  var herstel = document.createElement('button');
  herstel.type = 'button'; herstel.className = 'herstel'; herstel.textContent = 'Terug naar standaard';
  herstel.addEventListener('click', function () {
    window.TIB_PANO_EIGEN.herstel(); toonKeuzes(); werkBewegingBij('panorama'); werkBewegingBij('trein');
  });
  keuze.appendChild(herstel);
  function zetOpen(open) {
    keuze.hidden = !open; instelKnop.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) toonKeuzes();
  }
  instelKnop.addEventListener('click', function () { zetOpen(keuze.hidden); });
  document.addEventListener('click', function (e) {
    if (!keuze.hidden && !keuze.contains(e.target) && !instelKnop.contains(e.target)) zetOpen(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !keuze.hidden) { zetOpen(false); instelKnop.focus(); }
  });

  var vak = null;
  function plaats() {
    // De pagina wordt na het laden opnieuw opgebouwd; daarom alles steeds terugzetten als het weg is.
    if (!document.head.contains(css)) document.head.appendChild(css);
    document.documentElement.classList.add('pano-' + variant);
    var hero = document.querySelector('section.hero');
    if (!hero) return;
    if (!vak) {
      vak = document.createElement('div');
      vak.className = 'tibpano';
      var tip = document.createElement('div');
      tip.className = 'tibpano-tip';
      tip.textContent = 'Sleep om rond te kijken';
      vak.appendChild(tip);
      setTimeout(function () { tip.classList.add('weg'); }, 6000);
      vak.addEventListener('pointerdown', function () { tip.classList.add('weg'); });
    }
    if (!document.contains(vak)) {
      if (variant === 'strook') hero.parentNode.insertBefore(vak, hero);
      else hero.insertBefore(vak, hero.firstChild);
    }
    if (!vak._pano) vak._pano = window.TibPanorama(vak, BEELD, {
      snelheid: getal(I('panorama').snelheid, 14), richting: I('panorama').richting === 'rechts' ? -1 : 1,
      naad: 0.05, start: 0.42 });
    window.__pano = vak._pano;
    if (vlieg.parentNode !== vak) vak.appendChild(vlieg);
    if (instelKnop.parentNode !== vak) { vak.appendChild(instelKnop); vak.appendChild(keuze); }
    if (!vliegGestart) { vliegGestart = true; vliegWacht = setTimeout(vliegen, 2500); }
    vliegBijwerken();
    if (variant === 'venster') {
      var grid = hero.querySelector('.hero-grid');
      werkCijfersBij(hero);
      if (grid && cijfers.parentNode !== grid) grid.appendChild(cijfers);
    }
  }
  setInterval(plaats, 400);
  plaats();

  /* ── Afstellen: ?afstellen=1 achter het adres (alleen in die browser) ── */
  var AFSTELLEN = /[?&]afstellen=1/.test(location.search);
  if (!AFSTELLEN) return;
  window.__tibVlieg = { herstart: function () { if (vliegRit) vliegRit.cancel(); vliegen(); } };
  var VELDEN = [
    ['panorama', 'snelheid', 'Panorama — snelheid', 0, 60, 1],
    ['panorama', 'richting', 'Panorama — richting', ['links', 'rechts']],
    ['trein', 'snelheid', 'Trein — snelheid', 30, 300, 5],
    ['trein', 'richting', 'Trein — richting', ['rechts', 'links']],
    ['trein', 'pauze', 'Trein — leeg tussen ritten (s)', 0, 20, 0.5],
    ['trein', 'stopOpMuis', 'Trein — stoppen onder de muis', [true, false]],
    ['vliegtuig', 'snelheid', 'Vliegtuig — snelheid', 20, 250, 5],
    ['vliegtuig', 'pauze', 'Vliegtuig — leeg tussen vluchten (s)', 0, 60, 1],
    ['vliegtuig', 'ondertitel', 'Vliegtuig — ondertitel', 'tekst'],
    ['vosje', 'hoeVaak', 'Vosje — elke zoveelste rit', 1, 6, 1],
    ['vosje', 'kans', 'Vosje — kans (0–1)', 0, 1, 0.05],
    ['vosje', 'wacht', 'Vosje — wacht na het witte blok (s)', 0, 5, 0.1],
    ['vosje', 'duur', 'Vosje — hoe lang kijken (s)', 0.5, 8, 0.1]
  ];
  var paneel = document.createElement('div');
  paneel.setAttribute('style', 'position:fixed;right:14px;bottom:14px;z-index:99999;width:300px;max-height:80vh;overflow:auto;' +
    'background:#fff;border:1px solid #ddd;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.18);padding:12px 14px;' +
    'font:13px/1.35 system-ui,sans-serif;color:#1d2530');
  paneel.innerHTML = '<b style="display:block;margin-bottom:8px">Afstellen (alleen jij ziet dit)</b>';
  function pasToe(deel) {
    var o = window.TIB_PANO;
    if (deel === 'panorama' && window.__pano && window.__pano.instel) {
      window.__pano.instel({ snelheid: getal(o.panorama.snelheid, 14), richting: o.panorama.richting === 'rechts' ? -1 : 1 });
    }
    if (deel === 'trein' && window.__tibTrein) window.__tibTrein.herstart();
    if (deel === 'vliegtuig') { zetOndertitel(); }
  }
  VELDEN.forEach(function (v) {
    var deel = v[0], sleutel = v[1], rij = document.createElement('label');
    rij.setAttribute('style', 'display:block;margin:8px 0');
    var kop = document.createElement('div'); kop.setAttribute('style', 'display:flex;justify-content:space-between;gap:8px');
    var naam = document.createElement('span'); naam.textContent = v[2];
    var waarde = document.createElement('b'); kop.appendChild(naam); kop.appendChild(waarde); rij.appendChild(kop);
    var huidig = window.TIB_PANO[deel][sleutel], el;
    if (Array.isArray(v[3])) {
      el = document.createElement('select');
      v[3].forEach(function (k) { var op = document.createElement('option'); op.value = String(k); op.textContent = String(k); el.appendChild(op); });
      el.value = String(huidig);
      el.onchange = function () { var w = el.value; window.TIB_PANO[deel][sleutel] = w === 'true' ? true : w === 'false' ? false : w; waarde.textContent = ''; pasToe(deel); };
    } else if (v[3] === 'tekst') {
      el = document.createElement('input'); el.type = 'text'; el.value = huidig;
      el.oninput = function () { window.TIB_PANO[deel][sleutel] = el.value; pasToe(deel); };
    } else {
      el = document.createElement('input'); el.type = 'range'; el.min = v[3]; el.max = v[4]; el.step = v[5]; el.value = huidig;
      waarde.textContent = huidig;
      el.oninput = function () { window.TIB_PANO[deel][sleutel] = Number(el.value); waarde.textContent = el.value; };
      el.onchange = function () { pasToe(deel); };
    }
    el.setAttribute('style', 'width:100%;margin-top:3px');
    rij.appendChild(el); paneel.appendChild(rij);
  });
  var kopieer = document.createElement('button');
  kopieer.type = 'button'; kopieer.textContent = 'Kopieer deze instellingen';
  kopieer.setAttribute('style', 'margin-top:8px;width:100%;padding:8px;border-radius:8px;border:0;background:#2d7f7b;color:#fff;font-weight:600;cursor:pointer');
  kopieer.onclick = function () {
    var tekst = JSON.stringify(window.TIB_PANO, null, 2);
    (navigator.clipboard ? navigator.clipboard.writeText(tekst) : Promise.reject()).then(
      function () { kopieer.textContent = 'Gekopieerd — plak het in de chat'; },
      function () { window.prompt('Kopieer dit:', tekst); });
  };
  paneel.appendChild(kopieer);
  function zetPaneel() { if (!document.body.contains(paneel)) document.body.appendChild(paneel); }
  setInterval(zetPaneel, 1000); zetPaneel();
})();
