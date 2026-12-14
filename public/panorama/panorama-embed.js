/* Draaiend panorama voor in een pagina (homepage Thuis in de Buurt).
   Gebruik: TibPanorama(element, 'beeld.webp', { snelheid: 18, naad: 0.08 })
   - draait langzaam en doorlopend, einde loopt over in het begin
   - slepen met muis of vinger (verticaal scrollen op de telefoon blijft werken)
   - stopt als het buiten beeld is en bij "minder beweging" in de systeeminstellingen */
(function () {
  function TibPanorama(houder, bron, opties) {
    opties = opties || {};
    var SNELHEID = opties.snelheid != null ? opties.snelheid : 18;   // beeldpixels per seconde
    var NAAD = opties.naad || 0.08;          // overloop einde -> begin, deel van de breedte
    var KIJKHOEK = opties.kijkhoek || 50;    // hoe 'rond' het voelt
    var GEVOEL = 1.2;

    var canvas = document.createElement('canvas');
    canvas.className = 'tibpano-doek';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', opties.label || 'Panorama van Scheveningen');
    houder.appendChild(canvas);

    var knop = document.createElement('button');
    knop.type = 'button';
    knop.className = 'tibpano-knop';
    houder.appendChild(knop);

    var gl = canvas.getContext('webgl', { antialias: false });
    if (!gl) { houder.style.background = 'url(' + bron + ') center/auto 100% repeat-x'; return; }

    var vs = 'attribute vec2 p; varying vec2 s; void main(){ s = p; gl_Position = vec4(p,0.,1.); }';
    var fs = [
      'precision highp float; varying vec2 s;',
      'uniform sampler2D beeld; uniform vec2 maat; uniform float verschuif, tanHalf, pxPerRad, naad, vSchaal;',
      'vec3 pak(float u, float v){ return texture2D(beeld, vec2(u / maat.x, v)).rgb; }',
      'void main(){',
      '  float hoek = atan(s.x * tanHalf); float c = cos(hoek);',
      '  float v = 0.5 - s.y * 0.5 * c * vSchaal;',
      '  float periode = maat.x - naad;',
      '  float u = mod(verschuif + hoek * pxPerRad, periode);',
      '  vec3 kleur = pak(u, v);',
      '  if (u < naad) { kleur = mix(pak(u + periode, v), kleur, smoothstep(0.0, 1.0, u / naad)); }',
      '  gl_FragColor = vec4(kleur, 1.0);',
      '}'
    ].join('\n');
    function sh(t, b) { var x = gl.createShader(t); gl.shaderSource(x, b); gl.compileShader(x); return x; }
    var prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {};
    ['beeld','maat','verschuif','tanHalf','pxPerRad','naad','vSchaal'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });

    // richting 1: het landschap schuift naar links; -1: naar rechts
    var bw = 1, bh = 1, schaal = 1, pos = 0, vaart = 0, richting = opties.richting === -1 ? -1 : 1, klaar = false, zichtbaar = true;
    var vast = false;   // even stilhouden (bv. zolang de muis op het treintje staat), los van de pauzeknop
    var speelt = !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    var sleep = null;

    // Het beeld wordt vooraf op precies de schermresolutie gezet (1 beeldpunt = 1 schermpunt),
    // dat is scherper dan de grafische kaart laten schalen en flikkert niet tijdens het draaien.
    var img = new Image(), tex = null, laatsteH = 0;
    function textuur(hoogtePx) {
      var maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 4096;   // oudere telefoons: max 4096 breed
      var k = Math.min(1, hoogtePx / img.naturalHeight, maxTex / img.naturalWidth);
      var w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
      if (h === laatsteH) return;
      var bron2 = img;
      if (k < 1) {
        bron2 = document.createElement('canvas'); bron2.width = w; bron2.height = h;
        var c = bron2.getContext('2d'); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
        c.drawImage(img, 0, 0, w, h);
      }
      if (!tex) tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, bron2);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (laatsteH) pos = pos * w / bw;          // zelfde plek houden na het wisselen
      bw = w; bh = h; laatsteH = h;
      gl.uniform2f(U.maat, bw, bh);
      gl.uniform1f(U.naad, Math.round(bw * NAAD));
    }
    function maat() {
      var r = houder.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      textuur(canvas.height);
      schaal = r.height / bh;
      var tanHalf = Math.tan(KIJKHOEK * Math.PI / 360);
      gl.uniform1f(U.tanHalf, tanHalf);
      gl.uniform1f(U.pxPerRad, (r.width / 2) / tanHalf / schaal);
      gl.uniform1f(U.vSchaal, 1.0);
    }
    function zetKnop() {
      knop.setAttribute('aria-label', speelt ? 'Panorama pauzeren' : 'Panorama laten draaien');
      knop.title = speelt ? 'Pauzeren' : 'Laten draaien';
      knop.innerHTML = speelt
        ? '<svg viewBox="0 0 14 14" aria-hidden="true"><rect x="2.5" y="1.5" width="3" height="11" rx="1" fill="currentColor"/><rect x="8.5" y="1.5" width="3" height="11" rx="1" fill="currentColor"/></svg>'
        : '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3.5 1.8v10.4a.8.8 0 0 0 1.2.7l8.4-5.2a.8.8 0 0 0 0-1.4L4.7 1.1a.8.8 0 0 0-1.2.7z" fill="currentColor"/></svg>';
    }
    knop.addEventListener('click', function () { speelt = !speelt; zetKnop(); });

    var vorige = performance.now();
    function stap(nu) {
      var dt = Math.min((nu - vorige) / 1000, 0.1); vorige = nu;
      if (klaar && zichtbaar) {
        if (!sleep) {
          var doel = speelt && !vast ? SNELHEID * richting : 0;
          vaart += (doel - vaart) * (1 - Math.exp(-dt / GEVOEL * 2.5));
          pos += vaart * dt;
        }
        gl.uniform1f(U.verschuif, pos);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      requestAnimationFrame(stap);
    }

    canvas.addEventListener('pointerdown', function (e) {
      canvas.setPointerCapture(e.pointerId); houder.classList.add('sleept');
      sleep = { x: e.clientX, pos: pos, t: performance.now(), lx: e.clientX, v: 0 };
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!sleep) return;
      var nu = performance.now();
      pos = sleep.pos - (e.clientX - sleep.x) / schaal;
      var v = -(e.clientX - sleep.lx) / schaal / Math.max((nu - sleep.t) / 1000, 0.001);
      sleep.v = sleep.v * 0.6 + v * 0.4; sleep.t = nu; sleep.lx = e.clientX;
    });
    function los() {
      if (!sleep) return;
      vaart = performance.now() - sleep.t > 120 ? 0 : Math.max(-2500, Math.min(2500, sleep.v));
      if (Math.abs(vaart) > 30) richting = vaart > 0 ? 1 : -1;
      sleep = null; houder.classList.remove('sleept');
    }
    canvas.addEventListener('pointerup', los);
    canvas.addEventListener('pointercancel', los);
    // alleen horizontaal scrollen (trackpad) draait het panorama; gewoon scrollen blijft de pagina
    canvas.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); pos += e.deltaX / schaal; }
    }, { passive: false });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { zichtbaar = es[0].isIntersecting; vorige = performance.now(); }).observe(houder);
    }

    img.onload = function () {
      gl.uniform1i(U.beeld, 0);
      maat();
      pos = bw * (opties.start != null ? opties.start : 0.45);
      vaart = speelt ? SNELHEID * richting : 0;
      zetKnop(); klaar = true;
      houder.classList.add('klaar');
    };
    img.src = bron;
    if ('ResizeObserver' in window) new ResizeObserver(function () { if (klaar) maat(); }).observe(houder);
    else addEventListener('resize', function () { if (klaar) maat(); });
    requestAnimationFrame(stap);

    return { get pos() { return pos; }, set pos(w) { pos = w; vaart = 0; }, get speelt() { return speelt; },
             pauze: function (aan) { speelt = !aan; zetKnop(); },
             houdVast: function (aan) { vast = !!aan; },
             instel: function (o) {
               if (o.snelheid != null) SNELHEID = Math.max(0, Number(o.snelheid) || 0);
               if (o.richting === 1 || o.richting === -1) richting = o.richting;
             } };
  }
  window.TibPanorama = TibPanorama;
})();
