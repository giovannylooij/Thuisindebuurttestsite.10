/* Draaiend panorama van Scheveningen bovenaan de homepage (idee Gio, live 14-12-2026).
   Met vliegtuigje (Luxsoft-banner) en tellers onder de hero-tekst.
   Bron en proefversie: ideeen/panorama-scheveningen/proef-home.js */
(function () {
  var MAP = '/public/panorama/';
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

    /* vliegtuigje met Luxsoft-sleepbanner door de lucht */
    '.tibvlieg { position: absolute; left: 0; top: 8%; z-index: 2; width: clamp(180px, 22vw, 340px); display: block;',
    '  will-change: transform; border-radius: 10px; }',
    '.tibvlieg img { display: block; width: 100%; height: auto; pointer-events: none; user-select: none;',
    '  filter: drop-shadow(0 8px 10px rgba(20,40,70,.16)); animation: tibvlieg-dein 4.6s ease-in-out infinite; }',
    '@keyframes tibvlieg-dein { 0%, 100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-7px) rotate(-.7deg); } }',
    '.tibvlieg:focus-visible { outline: 3px solid #e8792b; outline-offset: 4px; }',
    '@media (max-width: 600px) { .tibvlieg { top: 15%; width: 160px; } }',
    '@media (prefers-reduced-motion: reduce) { .tibvlieg img { animation: none; } }',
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
  var VLIEG_SNELHEID = 75;   // schermpunten per seconde
  var VLIEG_PAUZE = 14000;   // zo lang is de lucht leeg tussen twee vluchten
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
  vlieg.appendChild(vliegImg);
  // niet het slepen van het panorama starten als je op het vliegtuig klikt
  vlieg.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  var vliegRit = null, vliegWacht = null, opVlieg = false;
  var stilVoorkeur = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function vliegen() {
    clearTimeout(vliegWacht);
    var pano = vlieg.parentNode;
    if (!pano) { vliegWacht = setTimeout(vliegen, 1000); return; }
    var bw = pano.clientWidth, vw = vlieg.offsetWidth || 400;
    if (stilVoorkeur) { vlieg.style.transform = 'translateX(' + Math.max(0, bw - vw - 90) + 'px)'; return; }
    vliegRit = vlieg.animate(
      [{ transform: 'translateX(' + bw + 'px)' }, { transform: 'translateX(' + (-vw - 20) + 'px)' }],
      { duration: (bw + vw + 20) / VLIEG_SNELHEID * 1000, easing: 'linear', fill: 'both' }
    );
    vliegRit.onfinish = function () { vliegWacht = setTimeout(vliegen, VLIEG_PAUZE); };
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
    if (!vak._pano) vak._pano = window.TibPanorama(vak, BEELD, { snelheid: 22, naad: 0.05, start: 0.42 });
    window.__pano = vak._pano;
    if (vlieg.parentNode !== vak) vak.appendChild(vlieg);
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
})();
