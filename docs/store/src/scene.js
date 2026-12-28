/*
 * Builds the parts of a store image that are tedious in plain HTML:
 *   <svg class="cloud" data-cloud="7" style="left;top;width">  outlined cloud
 *   <div class="popup" data-route="/general" data-query="tab=..."> real popup
 *   <svg class="cursor"></svg>                                  mouse pointer
 *   <svg class="burst" data-size="180">                          pop lines
 * When everything has loaded, it sets <html data-ready>.
 */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const NAVY = '#1e285a';

  // A seeded random, so every render of an image looks the same.
  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  }

  function el(name, attrs, parent) {
    const e = document.createElementNS(NS, name);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    parent && parent.appendChild(e);
    return e;
  }

  function cloud(svg) {
    const rand = rng(Number(svg.dataset.cloud || 1));
    const puffs = [];
    const n = 5 + Math.floor(rand() * 3);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const r = 34 + rand() * 26 + Math.sin(t * Math.PI) * 30;
      puffs.push({
        x: 40 + t * 300 + (rand() - 0.5) * 20,
        y: 120 - r * 0.62 - rand() * 10,
        r,
      });
    }
    puffs.push(
      { x: 190, y: 112, r: 26 },
      { x: 70, y: 112, r: 26 },
      { x: 310, y: 112, r: 26 }
    );
    svg.setAttribute('viewBox', '-10 -30 400 180');
    const id = 'c' + Math.floor(rand() * 1e9);
    const clip = el('clipPath', { id }, el('defs', {}, svg));
    for (const p of puffs) el('circle', { cx: p.x, cy: p.y, r: p.r }, clip);
    // Outline: navy circles a bit larger, white ones on top merge the shape.
    const ink = el('g', { fill: NAVY }, svg);
    const body = el('g', { fill: '#fff' }, svg);
    for (const p of puffs) {
      el('circle', { cx: p.x, cy: p.y, r: p.r + 4 }, ink);
      el('circle', { cx: p.x, cy: p.y, r: p.r }, body);
    }
    // Shade the underside, inside the cloud's own shape.
    const shade = el('g', { 'clip-path': `url(#${id})` }, svg);
    el(
      'ellipse',
      { cx: 190, cy: 128, rx: 230, ry: 34, fill: '#cfe3f7' },
      shade
    );
    for (const p of puffs.slice(0, n))
      el(
        'circle',
        {
          cx: p.x - p.r * 0.25,
          cy: p.y - p.r * 0.3,
          r: p.r * 0.45,
          fill: 'rgba(255,255,255,0.9)',
        },
        shade
      );
  }

  function cursor(svg) {
    svg.setAttribute('viewBox', '0 0 40 52');
    el(
      'path',
      {
        d: 'M4 3 L4 40 L13 31 L20 47 L27 44 L20 28 L33 28 Z',
        fill: '#fff',
        stroke: NAVY,
        'stroke-width': 3.5,
        'stroke-linejoin': 'round',
      },
      svg
    );
  }

  function burst(svg) {
    const size = Number(svg.dataset.size || 180);
    svg.setAttribute('viewBox', `${-size / 2} ${-size / 2} ${size} ${size}`);
    svg.style.width = svg.style.height = size + 'px';
    const g = el(
      'g',
      { stroke: NAVY, 'stroke-width': size / 26, 'stroke-linecap': 'round' },
      svg
    );
    const n = 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.2;
      const r1 = size * 0.33,
        r2 = size * (i % 2 ? 0.43 : 0.49);
      el(
        'line',
        {
          x1: Math.cos(a) * r1,
          y1: Math.sin(a) * r1,
          x2: Math.cos(a) * r2,
          y2: Math.sin(a) * r2,
        },
        g
      );
    }
    // Bits of red rubber flying off
    const rand = rng(size);
    for (let i = 0; i < 7; i++) {
      const a = rand() * Math.PI * 2,
        r = size * (0.2 + rand() * 0.25);
      el(
        'path',
        {
          d: `M0 0 l${6 + rand() * 8} ${-3 - rand() * 4} l${2 + rand() * 4} ${8 + rand() * 6} Z`,
          transform: `translate(${Math.cos(a) * r} ${Math.sin(a) * r}) rotate(${rand() * 360})`,
          fill: '#ff5059',
          stroke: NAVY,
          'stroke-width': 2,
          'stroke-linejoin': 'round',
        },
        svg
      );
    }
  }

  function popup(box) {
    const frame = document.createElement('iframe');
    const q = new URLSearchParams(box.dataset.query || '');
    if (box.dataset.route) q.set('route', box.dataset.route);
    frame.src = '/docs/store/src/popup.html?' + q;
    box.appendChild(frame);
    const fixed = box.dataset.height;
    return new Promise((resolve) => {
      frame.addEventListener('load', () => {
        let last = 0,
          same = 0;
        const timer = setInterval(() => {
          const root = frame.contentDocument.querySelector('#root > div');
          const h = fixed ? Number(fixed) : root ? root.scrollHeight : 0;
          frame.style.height = h + 'px';
          same = h === last && h > 0 ? same + 1 : 0;
          last = h;
          if (same > 8) {
            clearInterval(timer);
            resolve();
          }
        }, 100);
      });
    });
  }

  document.querySelectorAll('svg.cloud').forEach(cloud);
  document.querySelectorAll('svg.cursor').forEach(cursor);
  document.querySelectorAll('svg.burst').forEach(burst);
  const waits = [...document.querySelectorAll('.popup')].map(popup);
  waits.push(document.fonts.ready);
  Promise.all(waits).then(() =>
    document.documentElement.setAttribute('data-ready', '')
  );
})();
