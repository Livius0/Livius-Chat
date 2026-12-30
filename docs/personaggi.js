// Personaggi 3D a cubetti, disegnati su canvas senza librerie.
// Uno grande a granelli dietro al titolo: molle come gelatina, il mouse lo tira e lo scorrimento lo scioglie.
// Uno per ogni scheda: spuntano e girano mentre si scorre.
(function () {
  'use strict';
  const FERMO = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const LUCE = [-.35, .8, .5], DIST = 14, ALZO = .22;
  const CA = Math.cos(ALZO), SA = Math.sin(ALZO);
  // Angoli di ogni faccia, in senso antiorario visti da fuori. La prima è quella davanti.
  const FACCE = [
    [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]],
    [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]],
    [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]],
    [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]],
    [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]],
    [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]
  ];
  const lim = (v, a, b) => Math.min(b, Math.max(a, v));
  const uguale = p => p;
  // Se il dispositivo fatica, il livello sale: meno pixel e, all'ultimo, metà dei disegni.
  const NITIDEZZA = [2, 1.5, 1.25], PAUSA = [5.5, 10.5, 30];
  let livello = 0, media = 16, contati = 0;

  function tinta(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    return 'rgb(' + Math.round((n >> 16) * k) + ',' + Math.round((n >> 8 & 255) * k) + ',' + Math.round((n & 255) * k) + ')';
  }

  // Un cubetto: centro, misure, colore, segni sulla faccia davanti [x, y, larghezza, altezza, colore], movimento.
  const cubo = (c, s, col, segni, f) => ({ c, s, col, segni: segni || [], f: f || uguale });

  // Braccio o gamba: ruota attorno alla spalla o all'anca. a = avanti (negativo), b = di lato.
  function arto(px, py, a, b) {
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    return p => {
      const y = p[1] * ca - p[2] * sa, z = p[1] * sa + p[2] * ca;
      return [px + p[0] * cb - y * sb, py + p[0] * sb + y * cb, z];
    };
  }

  function omino(o) {
    const r = [], sin = o.sin || [0, .08], des = o.des || [0, .08], passo = o.passo || 0;
    if (!o.seduto) [-1, 1].forEach(l => {
      const f = arto(l * .24, 1.1, l * passo, 0);
      r.push(cubo([0, -.45, 0], [.42, .9, .44], o.calzoni, null, f), cubo([0, -1, .06], [.44, .2, .56], '#23252c', null, f));
    });
    r.push(cubo([0, 1.65, 0], [.95, 1.1, .5], o.maglia));
    [[-1, sin], [1, des]].forEach(([l, m]) => {
      const f = arto(l * .64, 2.12, m[0], l * m[1]);
      r.push(cubo([0, -.4, 0], [.3, .8, .36], o.maglia, null, f), cubo([0, -.9, 0], [.26, .22, .3], o.pelle, null, f));
    });
    const occhi = [[-.18, .04, .17, .15, '#ffffff'], [.18, .04, .17, .15, '#ffffff'], [-.16, .03, .08, .11, '#23252c'], [.16, .03, .08, .11, '#23252c']];
    if (o.passamontagna) {
      r.push(cubo([0, 2.65, 0], [.86, .86, .86], '#23252c', [[0, .04, .66, .24, o.pelle]].concat(occhi)));
    } else {
      r.push(cubo([0, 2.65, 0], [.8, .8, .8], o.pelle, occhi.concat([[0, -.2, .24, .06, '#8a4a3c']])));
      r.push(cubo([0, 3.04, 0], [.88, .24, .88], o.capelli), cubo([0, 2.74, -.38], [.88, .58, .16], o.capelli));
    }
    if (o.cuffie) r.push(cubo([-.49, 2.65, 0], [.14, .36, .36], o.cuffie), cubo([.49, 2.65, 0], [.14, .36, .36], o.cuffie), cubo([0, 3.22, 0], [1.06, .1, .2], o.cuffie));
    return r;
  }

  function disegna(cv, cubi, giro, scala, salto) {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, NITIDEZZA[livello]), W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    if (scala <= .01) return;
    const S = h / 4.1 * scala, base = h * .93, cg = Math.cos(giro), sg = Math.sin(giro);
    const vista = p => {
      const y = p[1] + salto, x = p[0] * cg + p[2] * sg, z = p[2] * cg - p[0] * sg;
      return [x, y * CA - z * SA, y * SA + z * CA];
    };
    const punto = v => { const k = DIST / (DIST - v[2]) * S; return [w / 2 + v[0] * k, base - v[1] * k]; };
    const riempi = (v, col) => {
      g.beginPath();
      v.forEach((q, i) => { const p = punto(q); if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
      g.closePath();
      g.fillStyle = g.strokeStyle = col;
      g.lineWidth = .6;
      g.fill();
      g.stroke();
    };
    g.fillStyle = 'rgba(0,0,0,.32)';
    g.beginPath();
    g.ellipse(w / 2, base, S * .85 / (1 + salto), S * .22 / (1 + salto), 0, 0, Math.PI * 2);
    g.fill();

    cubi.map(q => ({ q, z: vista(q.f(q.c))[2] })).sort((a, b) => a.z - b.z).forEach(({ q }) => {
      const pos = (x, y, z) => vista(q.f([q.c[0] + x, q.c[1] + y, q.c[2] + z]));
      FACCE.forEach((fa, i) => {
        const v = fa.map(a => pos(a[0] * q.s[0] / 2, a[1] * q.s[1] / 2, a[2] * q.s[2] / 2));
        const a = v[0], u = v[1].map((n, j) => n - a[j]), t = v[3].map((n, j) => n - a[j]);
        const n = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]];
        if (-n[0] * a[0] - n[1] * a[1] + n[2] * (DIST - a[2]) <= 0) return;
        const lung = Math.hypot(n[0], n[1], n[2]) || 1;
        const k = .6 + .4 * Math.max(0, (n[0] * LUCE[0] + n[1] * LUCE[1] + n[2] * LUCE[2]) / lung);
        riempi(v, tinta(q.col, Math.min(1, k)));
        if (i === 0) q.segni.forEach(([x, y, l, m, col]) => {
          const z = q.s[2] / 2;
          riempi([pos(x - l / 2, y - m / 2, z), pos(x + l / 2, y - m / 2, z), pos(x + l / 2, y + m / 2, z), pos(x - l / 2, y + m / 2, z)], tinta(col, Math.min(1, k + .12)));
        });
      });
    });
  }

  // Aspetto. "io" è il personaggio di Flavio con altri colori.
  const IO = { pelle: '#d9a27c', capelli: '#2b2430', maglia: '#2fa79b', calzoni: '#c9b48a' };
  const A = { pelle: '#8d5a3f', capelli: '#1f1b1d', maglia: '#e5b53a', calzoni: '#3b4a7a' };
  const B = { pelle: '#f0c3a0', capelli: '#b5512c', maglia: '#8a5bd0', calzoni: '#2f3340' };
  const C = { pelle: '#c98d66', capelli: '#e2c06a', maglia: '#d9486f', calzoni: '#40604f' };
  const D = { pelle: '#6f4632', capelli: '#3a2a22', maglia: '#4a90d9', calzoni: '#5a4a42' };
  const con = (base, altro) => omino(Object.assign({}, base, altro));
  const onda = (t, v, m) => Math.sin(t * v) * m;

  // Ogni scena riceve il tempo in secondi e restituisce i cubetti; "salto" e "giro" sono facoltativi.
  const SCENE = {
    saluto: t => ({ cubi: con(IO, { des: [0, 2.55 + onda(t, 5, .25)], sin: [onda(t, 1.6, .08), .1] }) }),
    gelato: t => ({
      cubi: con(C, { sin: [onda(t, 1.6, .08), .1], des: [-1.5, 0] }).concat([
        cubo([.64, 2.3, .95], [.16, .34, .16], '#d9a75a'), cubo([.64, 2.58, .95], [.34, .28, .34], '#ffd9e4')])
    }),
    chat: t => {
      const y = 3.2 + onda(t, 2, .06);
      return { cubi: con(B, { des: [-.5 + onda(t, 3, .2), .3] }).concat([
        cubo([1.1, y, .1], [1, .56, .16], '#f2f2f5', [[-.26, 0, .13, .13, '#e5703a'], [0, 0, .13, .13, '#e5703a'], [.26, 0, .13, .13, '#e5703a']]),
        cubo([.78, y - .36, .1], [.18, .18, .16], '#f2f2f5')]) };
    },
    voce: t => ({
      cubi: con(A, { cuffie: '#e5703a', des: [-1.9, -.12], sin: [onda(t, 4, .3), .35] }).concat([
        cubo([.5, 2.2, .98], [.14, .4, .14], '#3a3d47'), cubo([.5, 2.47, .98], [.26, .24, .26], '#a0a3af')])
    }),
    diretta: () => ({
      cubi: con(D, { sin: [-1.3, 0], des: [-1.3, 0] }).concat([
        cubo([0, 1.72, 1.05], [1.75, 1.05, .12], '#23252c', [[0, 0, 1.58, .88, '#4aa3ff'], [-.55, .27, .3, .16, '#ff4d5e'], [0, -.22, 1.58, .44, '#57b36a']])])
    }),
    suoni: t => {
      const s = Math.abs(Math.sin(t * 4)), cono = [[0, .22, .3, .3, '#e5703a'], [0, -.2, .44 + s * .06, .44 + s * .06, '#f2f2f5']];
      return { salto: s * .22, cubi: con(C, { sin: [0, 2.3 + s * .3], des: [0, 2.3 + s * .3] }).concat([
        cubo([-1.25, .5, 0], [.7, 1, .6], '#3a3d47', cono), cubo([1.25, .5, 0], [.7, 1, .6], '#3a3d47', cono)]) };
    },
    citta: t => ({
      giro: .35,
      cubi: con(IO, { passo: onda(t, 6, .55), sin: [onda(t, 6, .5), .06], des: [-onda(t, 6, .5), .06] }).concat([
        cubo([-1.25, .45, -.3], [.2, .9, .2], '#7a5236'), cubo([-1.25, 1.3, -.3], [.85, .85, .85], '#4f9a5b')])
    }),
    auto: t => {
      const ruote = [];
      [-1, 1].forEach(x => [-1, 1].forEach(z => ruote.push(cubo([x * .66, .32, z * .85], [.22, .6, .6], '#23252c'))));
      return { giro: .65, salto: Math.abs(onda(t, 9, .03)), cubi: con(IO, { seduto: true, sin: [-1.1 + onda(t, 2, .15), -.1], des: [-1.1 - onda(t, 2, .15), -.1] }).concat(ruote, [
        cubo([0, .72, 0], [1.3, .62, 2.6], '#d9486f', [[-.42, .06, .28, .18, '#fff2b0'], [.42, .06, .28, .18, '#fff2b0'], [0, -.16, .5, .14, '#23252c']])]) };
    },
    rapina: t => ({
      giro: onda(t, 1.4, .5),
      cubi: con(A, { passamontagna: true, sin: [-.3, .25], des: [-.35, .2] }).concat([
        cubo([.95, .95, .4], [.72, .72, .56], '#c9b48a', [[0, 0, .3, .3, '#f2b632']]), cubo([.95, 1.38, .4], [.3, .16, .26], '#a8926a')])
    }),
    giochi: t => ({
      cubi: con(B, { sin: [-1.25 + onda(t, 7, .06), -.12], des: [-1.25 - onda(t, 7, .06), -.12] }).concat([
        cubo([0, 1.85, 1.05], [1.15, .46, .24], '#f2f2f5', [[-.34, 0, .26, .08, '#23252c'], [-.34, 0, .08, .26, '#23252c'], [.28, -.06, .12, .12, '#e5703a'], [.44, .08, .12, .12, '#4aa3ff']])])
    }),
    punti: t => {
      const c = Math.cos(t * 2.4), s = Math.sin(t * 2.4), y = 3.1 + onda(t, 2, .08);
      return { cubi: con(D, { des: [0, 2.2] }).concat([
        cubo([0, 0, 0], [.66, .66, .14], '#f2b632', [[0, 0, .3, .36, '#fff2b0']], p => [1.25 + p[0] * c + p[2] * s, y + p[1], p[2] * c - p[0] * s])]) };
    },
    chiamata: t => ({
      cubi: con(C, { des: [-2.5, .05], sin: [0, 2.4 + onda(t, 5, .25)] }).concat([cubo([.56, 2.72, .5], [.14, .56, .28], '#23252c')])
    }),
    dispositivi: t => ({
      cubi: con(A, { sin: [-1.35 + onda(t, 2, .06), .05], des: [-1.35 - onda(t, 2, .06), .05] }).concat([
        cubo([-.72, 2.05, 1.05], [.4, .68, .1], '#23252c', [[0, .02, .32, .54, '#57b36a']]),
        cubo([.72, 2.05, 1.05], [1.05, .72, .1], '#23252c', [[0, 0, .93, .6, '#57b36a']])])
    })
  };
  // Nello stesso ordine delle schede di "Cosa puoi fare".
  const SCHEDE = ['chat', 'voce', 'diretta', 'suoni', 'citta', 'auto', 'rapina', 'giochi', 'punti', 'chiamata', 'dispositivi'];

  const tutti = new Map(), visibili = new Set();
  const puntatore = { x: 0, y: 0, su: false };
  let mouse = 0, attivo = false, ultimo = 0;

  function aggiungi(dove, classe, scena, base) {
    const cv = document.createElement('canvas');
    cv.className = 'omino ' + classe;
    cv.setAttribute('aria-hidden', 'true');
    dove.appendChild(cv);
    tutti.set(cv, { scena: SCENE[scena], base, eroe: base !== undefined, fase: tutti.size * 1.7 });
  }

  // La figura dietro al titolo: il personaggio fatto di granelli, con WebGL. Restituisce null se non è disponibile.
  const VERTICI = `
    attribute vec3 p; attribute vec3 n; attribute vec3 c; attribute vec2 k;
    uniform float t, giro, scala, raggio, forza, sciolto, punto, piega, schiaccia;
    uniform vec2 ris, centro, mouse, testa, tira;
    varying vec4 col;
    vec2 ruota(vec2 v, float a) { float s = sin(a), o = cos(a); return vec2(v.x * o - v.y * s, v.x * s + v.y * o); }
    void main() {
      vec3 q = p, m = n, an = abs(n);
      float spigolo = smoothstep(.02, .22, 1. - max(an.x, max(an.y, an.z)));
      if (k.y > 1.5) {
        q.y -= 2.1;
        q.yz = ruota(q.yz, testa.y); m.yz = ruota(m.yz, testa.y);
        q.xz = ruota(q.xz, -testa.x); m.xz = ruota(m.xz, -testa.x);
        q.y += 2.1;
      } else if (k.y > .5) {
        float a = 2.5 + sin(t * 3.2) * .2;
        vec2 perno = vec2(.63, 2.04);
        q.xy = ruota(q.xy - perno, a) + perno; m.xy = ruota(m.xy, a);
      }
      // Gelatina: i piedi stanno fermi, più si sale più il corpo si piega, si schiaccia e ondeggia.
      float alto = q.y / 3.2, molle = .35 + alto;
      q.y *= 1. + schiaccia + sin(t * 1.9) * .012;
      q.xz *= 1. - schiaccia * .7 - sin(t * 1.9 + q.y * 1.6) * .018;
      q.x += piega * alto * alto + sin(t * 2.2 - q.y * 1.9) * .035 * molle;
      q.z += cos(t * 1.7 - q.y * 1.6) * .03 * molle;
      q.xz = ruota(q.xz, -giro); m.xz = ruota(m.xz, -giro);
      float r1 = fract(k.x * 91.7), r2 = fract(k.x * 47.3), r3 = fract(k.x * 13.9);
      q += (m * .8 + vec3(r1 - .5, r2 - .2, r3 - .5) * 3.) * sciolto * (.4 + k.x);
      float prosp = 9. / (9. - q.z);
      vec2 s = centro + vec2(q.x, q.y - 2.) * prosp * scala;
      vec2 d = s - mouse;
      float l = max(length(d), .001), u = l / raggio, f = exp(-u * u * 2.2) * forza;
      s += d / l * f * raggio * (.4 + .2 * r1 + .07 * sin(u * 7. - t * 6.));
      s += tira * exp(-u * u * .5);
      m = normalize(m);
      float vista = dot(m, normalize(vec3(-q.x, 2. - q.y, 9. - q.z)));
      float bordo = max(pow(1. - clamp(vista, 0., 1.), 4.), spigolo * .6);
      vec3 luce = mix(c, vec3(1.), .5);
      // Ogni faccia ha la sua luce, come i cubetti della città.
      float faccia = .5 + .5 * max(0., dot(m, vec3(-.35, .75, .56)));
      float grana = (.4 + .6 * r2) * faccia * (.92 + .08 * sin(t * 2.5 + k.x * 60.));
      float a = mix(.13, 1., smoothstep(ris.y * .3, ris.y * .55, s.y)) * (1. - sciolto) * (1. - f * .45);
      col = vec4(mix(c * grana, luce, clamp(bordo * 1.4, 0., 1.)) * a, a);
      gl_PointSize = punto;
      gl_Position = vista < .02 ? vec4(3., 3., 0., 1.) : vec4(s / ris * 2. - 1., 0., 1.);
    }`;
  const FRAMMENTI = 'precision mediump float; varying vec4 col; void main() { gl_FragColor = col; }';

  // Parti squadrate come i personaggi dell'app: centro, misure, raggio degli spigoli, colore,
  // gruppo (0 corpo, 1 braccio che saluta, 2 testa). La prima è il viso.
  const PELLE = [1, .77, .59], CAPELLI = [.5, .36, .72], MAGLIA = [.14, .8, .73], CALZONI = [.86, .76, .55], SCARPE = [.42, .45, .56];
  const PARTI = [
    [[0, 2.6, 0], [.96, .92, .9], .045, PELLE, 2],
    [[0, 3.03, -.02], [1.06, .3, 1.02], .045, CAPELLI, 2],
    [[0, 2.68, -.42], [1.06, .66, .22], .045, CAPELLI, 2],
    [[0, 1.6, 0], [.95, 1.1, .5], .045, MAGLIA, 0],
    [[-.63, 1.74, 0], [.29, .8, .34], .04, MAGLIA, 0],
    [[-.63, 1.22, 0], [.26, .26, .3], .04, PELLE, 0],
    [[.63, 1.74, 0], [.29, .8, .34], .04, MAGLIA, 1],
    [[.63, 1.22, 0], [.26, .26, .3], .04, PELLE, 1],
    [[-.24, .62, 0], [.43, .88, .44], .04, CALZONI, 0],
    [[.24, .62, 0], [.43, .88, .44], .04, CALZONI, 0],
    [[-.24, .1, .06], [.45, .2, .56], .04, SCARPE, 0],
    [[.24, .1, .06], [.45, .2, .56], .04, SCARPE, 0]
  ];

  function granelli(quanti) {
    const area = s => 2 * (s[0] * s[1] + s[1] * s[2] + s[0] * s[2]);
    const totale = PARTI.reduce((a, q) => a + area(q[1]), 0), dati = [];
    PARTI.forEach(([c, s, r, col, gruppo], io) => {
      const facce = [s[1] * s[2], s[0] * s[2], s[0] * s[1]], somma = facce[0] + facce[1] + facce[2];
      for (let i = Math.round(quanti * area(s) / totale); i > 0; i--) {
        // Punto a caso sulla faccia di una scatola, poi arrotondato agli angoli.
        let u = Math.random() * somma, asse = 0;
        while (asse < 2 && u > facce[asse]) u -= facce[asse++];
        const v = s.map(l => (Math.random() - .5) * l);
        v[asse] = (Math.random() < .5 ? -.5 : .5) * s[asse];
        const dentro = v.map((x, j) => lim(x, r - s[j] / 2, s[j] / 2 - r));
        let n = v.map((x, j) => x - dentro[j]);
        const l = Math.hypot(n[0], n[1], n[2]) || 1;
        n = n.map(x => x / l);
        const p = dentro.map((x, j) => c[j] + x + n[j] * r);
        // Via i granelli nascosti dentro un'altra parte dello stesso gruppo.
        if (PARTI.some((q, j) => j !== io && q[4] === gruppo && p.every((x, a) => Math.abs(x - q[0][a]) < q[1][a] / 2 - .005))) continue;
        let tinta3 = col;
        if (io === 0 && n[2] > .7) {
          // Occhi quadrati con la pupilla, sopracciglia e bocca dritta.
          const x = Math.abs(p[0]) - .21, y = p[1] - 2.6;
          if (Math.abs(x) < .105 && Math.abs(y) < .09) { if (Math.abs(x + .025) < .05 && Math.abs(y) < .065) continue; tinta3 = [1.5, 1.5, 1.5]; }
          else if (Math.abs(x) < .12 && Math.abs(y - .145) < .022) tinta3 = CAPELLI;
          else if (Math.abs(p[0]) < .14 && Math.abs(y + .24) < .026) tinta3 = [.62, .25, .22];
        }
        dati.push(p[0], p[1], p[2], n[0], n[1], n[2], tinta3[0], tinta3[1], tinta3[2], Math.random(), gruppo);
      }
    });
    return new Float32Array(dati);
  }

  // Una molla: insegue il valore, lo supera e torna indietro. Rigida = veloce, frena = quanto smorza.
  function molla(rigida, frena) {
    const m = { x: 0, v: 0, vai: (meta, dt) => {
      for (let resta = dt; resta > 0; resta -= 1 / 120) {
        const passo = Math.min(resta, 1 / 120);
        m.v += ((meta - m.x) * rigida - m.v * frena) * passo;
        m.x += m.v * passo;
      }
      return m.x;
    } };
    return m;
  }

  function preparaFigura(cv) {
    const gl = cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!gl) return null;
    const prog = gl.createProgram();
    [[gl.VERTEX_SHADER, VERTICI], [gl.FRAGMENT_SHADER, FRAMMENTI]].forEach(([tipo, testo]) => {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, testo);
      gl.compileShader(s);
      gl.attachShader(prog, s);
    });
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(prog)); return null; }
    gl.useProgram(prog);
    const dati = granelli(window.innerWidth < 700 ? 40000 : 90000), quanti = dati.length / 11;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, dati, gl.STATIC_DRAW);
    [['p', 3, 0], ['n', 3, 3], ['c', 3, 6], ['k', 2, 9]].forEach(([nome, misura, da]) => {
      const a = gl.getAttribLocation(prog, nome);
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, misura, gl.FLOAT, false, 44, da * 4);
    });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const u = {};
    ['t', 'giro', 'scala', 'raggio', 'forza', 'sciolto', 'punto', 'piega', 'schiaccia', 'ris', 'centro', 'mouse', 'testa', 'tira'].forEach(n => { u[n] = gl.getUniformLocation(prog, n); });

    const mx = molla(170, 15), my = molla(170, 15), tiraX = molla(95, 6), tiraY = molla(95, 6), testaX = molla(60, 8), testaY = molla(60, 8);
    const giro = molla(40, 5), piega = molla(70, 5), schiaccia = molla(120, 6), forza = molla(80, 11);
    let prima = 0, ux = 0, uy = 0, scorri = window.scrollY, dentro = false;
    addEventListener('pointerdown', () => { schiaccia.v -= 1.8; }, { passive: true }); // un clic lo fa rimbalzare
    return ora => {
      const w = cv.clientWidth, h = cv.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5), W = Math.round(w * dpr), H = Math.round(h * dpr);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      gl.viewport(0, 0, W, H);
      const r = cv.getBoundingClientRect(), S = Math.min(h / 4.2, w / 3.3), cima = 70 + 1.25 * S;
      const t = FERMO ? 0 : ora / 1000, dt = lim((ora - prima) / 1000, .001, .05), raggio = Math.max(60, S * .5);
      prima = ora;
      const su = puntatore.su, x = puntatore.x - r.left, y = puntatore.y - r.top;
      if (su && !dentro) { mx.x = ux = x; my.x = uy = y; mx.v = my.v = 0; }
      dentro = su;
      // Velocità del mouse e dello scorrimento, in pixel al secondo: sono loro a scuotere la gelatina.
      const vx = su ? (x - ux) / dt : 0, vy = su ? (y - uy) / dt : 0, vs = (window.scrollY - scorri) / dt;
      if (su) { ux = x; uy = y; mx.vai(x, dt); my.vai(y, dt); }
      scorri = window.scrollY;
      tiraX.vai(lim(vx * .06, -raggio, raggio) * .8, dt);
      tiraY.vai(lim(vy * .06, -raggio, raggio) * .8, dt);
      testaX.vai(su ? lim((x - w / 2) / (w / 2), -1, 1) * .7 : 0, dt);
      testaY.vai(su ? lim((y - 70 - S * .6) / h, -1, 1) * .5 : 0, dt);
      giro.vai(FERMO ? 0 : Math.sin(t * .5) * .3 + testaX.x * .4, dt);
      piega.vai(lim(vx / 1600, -1, 1) * .45, dt);
      schiaccia.vai(lim(vs / 3000, -1, 1) * .16, dt);
      forza.vai(su ? 1 : 0, dt);
      gl.uniform1f(u.t, t);
      gl.uniform1f(u.giro, FERMO ? -.25 : giro.x);
      gl.uniform1f(u.piega, piega.x);
      gl.uniform1f(u.schiaccia, lim(schiaccia.x, -.25, .25));
      gl.uniform1f(u.scala, S * dpr);
      gl.uniform1f(u.raggio, raggio * dpr);
      gl.uniform1f(u.forza, forza.x);
      gl.uniform1f(u.sciolto, FERMO ? 0 : lim((window.scrollY - h * .25) / (h * .6), 0, 1));
      gl.uniform1f(u.punto, Math.max(2, Math.round(2 * dpr)));
      gl.uniform2f(u.ris, W, H);
      gl.uniform2f(u.centro, W / 2, H - cima * dpr);
      gl.uniform2f(u.mouse, mx.x * dpr, H - my.x * dpr);
      gl.uniform2f(u.tira, tiraX.x * dpr, -tiraY.x * dpr);
      gl.uniform2f(u.testa, testaX.x, testaY.x);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, quanti);
    };
  }

  function mostra(cv, ora) {
    const o = tutti.get(cv);
    if (o.fai) { o.fai(ora); return; }
    const s = o.scena(FERMO ? 0 : ora / 1000 + o.fase);
    let giro = (s.giro || 0) + (o.base || 0), scala = 1;
    if (!FERMO) {
      const r = cv.getBoundingClientRect(), vh = window.innerHeight;
      if (o.eroe) {
        giro += mouse * .5 + window.scrollY / vh * 2.2;
      } else {
        giro += lim((r.top + r.height / 2 - vh / 2) / vh, -.6, .6) * 2;
        const p = lim((vh - r.top) / (vh * .24), 0, 1) - 1;
        scala = Math.max(0, 1 + 2.7 * p * p * p + 1.7 * p * p); // spunta e rimbalza un po'
      }
    }
    disegna(cv, s.cubi, giro, scala, s.salto || 0);
  }

  function ciclo(ora) {
    if (!visibili.size) { attivo = false; return; }
    requestAnimationFrame(ciclo);
    const passato = ora - ultimo;
    if (passato < PAUSA[livello]) return; // di norma segue lo schermo, fino a circa 165 Hz
    ultimo = ora;
    if (passato < 200 && livello < 2) { // oltre è una pausa della pagina, non lentezza
      media += (passato - media) * .05;
      if (++contati > 60 && media > 26) { livello++; media = 16; contati = 0; }
    }
    visibili.forEach(cv => mostra(cv, ora));
  }

  const logo = document.querySelector('.hero');
  if (logo) {
    const cv = document.createElement('canvas');
    cv.id = 'figura';
    cv.setAttribute('aria-hidden', 'true');
    logo.appendChild(cv);
    const fai = preparaFigura(cv);
    if (fai) tutti.set(cv, { fai });
    else { cv.remove(); aggiungi(logo, 'eroe', 'saluto', -.35); aggiungi(logo, 'amico', 'gelato', .35); } // senza WebGL
  }
  document.querySelectorAll('.grid .card').forEach((c, i) => { if (SCHEDE[i]) aggiungi(c, 'su-scheda', SCHEDE[i]); });

  if (FERMO) {
    const fermi = () => tutti.forEach((o, cv) => mostra(cv, 0));
    fermi();
    addEventListener('resize', fermi);
    return;
  }
  const via = () => { puntatore.su = false; };
  addEventListener('pointermove', e => {
    mouse = e.clientX / window.innerWidth * 2 - 1;
    puntatore.x = e.clientX; puntatore.y = e.clientY; puntatore.su = true;
  }, { passive: true });
  addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') via(); }, { passive: true });
  addEventListener('pointercancel', via, { passive: true });
  document.documentElement.addEventListener('pointerleave', via);
  const oss = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) visibili.add(e.target); else visibili.delete(e.target); });
    if (visibili.size && !attivo) { attivo = true; requestAnimationFrame(ciclo); }
  });
  tutti.forEach((o, cv) => oss.observe(cv));
})();
