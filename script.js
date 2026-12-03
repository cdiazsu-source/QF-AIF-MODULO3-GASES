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

  window.addEventListener('resize', fit);
  fit();
  show((parseInt(location.hash.slice(1), 10) || 1) - 1);
})();
