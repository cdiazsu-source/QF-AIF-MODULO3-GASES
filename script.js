(function () {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const stage = document.getElementById('stage');
  const counter = document.getElementById('counter');
  const bar = document.getElementById('progress');
  let cur = 0;

  slides.forEach((el, k) => { const n = el.querySelector('.num'); if (n) n.textContent = String(k + 1).padStart(2, '0'); });

  function fit() {
    const s = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    stage.style.transform = 'translate(-50%,-50%) scale(' + s + ')';
  }

  function show(i) {
    cur = Math.max(0, Math.min(slides.length - 1, i));
    slides.forEach((el, k) => el.classList.toggle('active', k === cur));
    counter.textContent = (cur + 1) + ' / ' + slides.length;
    bar.style.width = ((cur + 1) / slides.length * 100) + '%';
    history.replaceState(null, '', '#' + (cur + 1));
  }

  const next = () => show(cur + 1);
  const prev = () => show(cur - 1);

  document.getElementById('next').onclick = next;
  document.getElementById('prev').onclick = prev;
  document.getElementById('full').onclick = toggleFull;

  function toggleFull() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
    else document.exitFullscreen();
  }

  document.addEventListener('keydown', e => {
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); prev(); }
    else if (e.key === 'Home') show(0);
    else if (e.key === 'End') show(slides.length - 1);
    else if (e.key === 'f' || e.key === 'F') toggleFull();
  });

  // Gestos táctiles
  let x0 = null;
  document.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  document.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) dx < 0 ? next() : prev();
    x0 = null;
  });

  // Cromatograma ilustrativo (picos gaussianos)
  (function chromatogram() {
    const svg = document.getElementById('chromato');
    if (!svg) return;
    const W = 1000, H = 340, L = 60, R = 20, T = 30, B = 50;
    const peaks = [ // [tR, altura, sigma]
      [1.6, 0.12, 0.03], [3.1, 0.55, 0.05], [4.4, 0.95, 0.06], [6.0, 0.4, 0.07], [7.3, 0.7, 0.08]
    ];
    const tmax = 9;
    const X = t => L + t / tmax * (W - L - R);
    const Y = v => H - B - v * (H - B - T - 20);
    let d = '';
    for (let t = 0; t <= tmax; t += 0.02) {
      let v = 0.015;
      peaks.forEach(p => { v += p[1] * Math.exp(-Math.pow(t - p[0], 2) / (2 * p[2] * p[2])); });
      d += (t === 0 ? 'M' : 'L') + X(t).toFixed(1) + ' ' + Y(v).toFixed(1);
    }
    let out = '<line class="axis" x1="' + L + '" y1="' + (H - B) + '" x2="' + (W - R) + '" y2="' + (H - B) + '"/>' +
              '<line class="axis" x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + (H - B) + '"/>';
    for (let t = 0; t <= tmax; t++) {
      out += '<line class="axis" x1="' + X(t) + '" y1="' + (H - B) + '" x2="' + X(t) + '" y2="' + (H - B + 6) + '"/>' +
             '<text class="tick" x="' + X(t) + '" y="' + (H - B + 24) + '" text-anchor="middle">' + t + '</text>';
    }
    out += '<text class="tick" x="' + (W / 2) + '" y="' + (H - 6) + '" text-anchor="middle">Tiempo de retención (min)</text>' +
           '<text class="tick" transform="translate(18 ' + (H / 2) + ') rotate(-90)" text-anchor="middle">Señal del detector</text>' +
           '<path class="trace" d="' + d + '"/>';
    peaks.forEach((p, i) => {
      out += '<text class="lbl" x="' + X(p[0]) + '" y="' + (Y(p[1]) - 8) + '">' + (i + 1) + '</text>';
    });
    svg.innerHTML = out;
  })();

  // Curva de calibración
  (function calcurve() {
    const svg = document.getElementById('calcurve');
    if (!svg) return;
    const W = 1000, H = 400, L = 80, R = 30, T = 20, B = 55;
    const pts = [[65, 0.02332], [339, 0.13712], [679, 0.29646], [970, 0.56827]];
    const m = 5.8698e-4, b = -0.044973, sm = [187.9, 0.06532];
    const X = c => L + c / 1100 * (W - L - R), Y = v => H - B - v / 0.65 * (H - B - T);
    let o = '';
    for (let v = 0; v <= 0.6; v += 0.1) o += '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '"/><text class="tick" x="' + (L - 10) + '" y="' + (Y(v) + 5) + '" text-anchor="end">' + v.toFixed(1) + '</text>';
    for (let c = 0; c <= 1000; c += 200) o += '<text class="tick" x="' + X(c) + '" y="' + (H - B + 24) + '" text-anchor="middle">' + c + '</text>';
    o += '<line class="axis" x1="' + L + '" y1="' + (H - B) + '" x2="' + (W - R) + '" y2="' + (H - B) + '"/><line class="axis" x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + (H - B) + '"/>' +
         '<text class="tick" x="' + (W / 2) + '" y="' + (H - 8) + '" text-anchor="middle">Concentración de benceno (ppm)</text>' +
         '<text class="tick" transform="translate(20 ' + (H / 2) + ') rotate(-90)" text-anchor="middle">Ra = área EE / área EI</text>' +
         '<line class="line" x1="' + X(0) + '" y1="' + Y(b) + '" x2="' + X(1050) + '" y2="' + Y(m * 1050 + b) + '"/>';
    pts.forEach(p => { o += '<circle class="pt" cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="7"/>'; });
    o += '<line stroke="#b5473a" stroke-dasharray="5 4" x1="' + L + '" x2="' + X(sm[0]) + '" y1="' + Y(sm[1]) + '" y2="' + Y(sm[1]) + '"/><line stroke="#b5473a" stroke-dasharray="5 4" x1="' + X(sm[0]) + '" x2="' + X(sm[0]) + '" y1="' + Y(sm[1]) + '" y2="' + (H - B) + '"/>' +
         '<circle class="sm" cx="' + X(sm[0]) + '" cy="' + Y(sm[1]) + '" r="8"/><text class="lbl" x="' + (X(sm[0]) + 14) + '" y="' + (Y(sm[1]) - 10) + '">M21 ≈ 188 ppm</text>';
    svg.innerHTML = o;
  })();

  // Gráficas frente al split
  (function splitCharts() {
    const X = [5, 10, 20, 50];
    const G = {
      bz:  { hetp: [15.595, 12.912, 12.398, 9.868], N: [9618, 11617, 12098, 15200], T: [1.408, 1.491, 1.438, 1.392], Rs: [1.837, 2.041, 2.095, 2.337] },
      tol: { hetp: [11.028, 9.626, 8.423, 6.687], N: [13602, 15583, 17809, 22431], T: [0.952, 1.020, 1.073, 1.124], Rs: [3.598, 3.936, 6.058, 6.764] }
    };
    const OUR = { bz: { hetp: 5.069, N: 30079, T: 1.349, Rs: 3.284 }, tol: { hetp: 4.031, N: 37455, T: 1.118, Rs: null } };
    const defs = [['ch-rs', 'Rs', 'Resolución (Rs)', 1], ['ch-t', 'T', 'Factor de asimetría (T)', 2], ['ch-n', 'N', 'Platos teóricos (N)', 0], ['ch-h', 'hetp', 'HETP', 1]];
    defs.forEach(function (d) {
      const svg = document.getElementById(d[0]); if (!svg) return;
      const k = d[1], dec = d[3];
      const W = 540, H = 380, L = 70, R = 20, T = 40, B = 70;
      const vals = G.bz[k].concat(G.tol[k]);
      [OUR.bz[k], OUR.tol[k]].forEach(function (v) { if (v != null) vals.push(v); });
      let lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
      const pad = (hi - lo) * 0.12; lo = Math.max(0, lo - pad); hi += pad;
      const px = function (i) { return L + 30 + i * (W - L - R - 60) / 3; };
      const py = function (v) { return H - B - (v - lo) / (hi - lo) * (H - B - T); };
      let o = '<text class="ctitle" x="' + (W / 2) + '" y="24" text-anchor="middle">' + d[2] + '</text>';
      for (let t = 0; t <= 4; t++) {
        const v = lo + (hi - lo) * t / 4;
        o += '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + py(v) + '" y2="' + py(v) + '"/><text class="tick" x="' + (L - 8) + '" y="' + (py(v) + 4) + '" text-anchor="end">' + v.toFixed(dec).replace('.', ',') + '</text>';
      }
      X.forEach(function (x, i) { o += '<text class="tick" x="' + px(i) + '" y="' + (H - B + 22) + '" text-anchor="middle">' + x + ':1</text>'; });
      o += '<line class="axis" x1="' + L + '" y1="' + (H - B) + '" x2="' + (W - R) + '" y2="' + (H - B) + '"/><line class="axis" x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + (H - B) + '"/>' +
           '<text class="tick" x="' + (W / 2) + '" y="' + (H - 22) + '" text-anchor="middle">Relación de split</text>';
      ['bz', 'tol'].forEach(function (s) {
        const pts = G[s][k].map(function (v, i) { return px(i) + ',' + py(v); }).join(' ');
        o += '<polyline class="ln ' + s + '" points="' + pts + '"/>';
        G[s][k].forEach(function (v, i) { o += '<circle class="pt ' + s + '" cx="' + px(i) + '" cy="' + py(v) + '" r="6"/>'; });
        const ov = OUR[s][k];
        if (ov != null) { const cx = px(2) + 16, cy = py(ov); o += '<path class="dm ' + s + '" d="M' + cx + ' ' + (cy - 8) + ' L' + (cx + 8) + ' ' + cy + ' L' + cx + ' ' + (cy + 8) + ' L' + (cx - 8) + ' ' + cy + ' Z"/>'; }
      });
      svg.innerHTML = o;
    });
  })();

  window.addEventListener('resize', fit);
  fit();
  show((parseInt(location.hash.slice(1), 10) || 1) - 1);
})();
