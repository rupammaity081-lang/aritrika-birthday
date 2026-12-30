/* The tree branch the photos hang from, and the inked penguins, lotuses and green hearts. */
window.Garden = (() => {
  const TAU = Math.PI * 2;
  const seeded = s => () => { s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x6d2b79f5 | 0; let t = Math.imul(s ^ (s >>> 13), 3266489917); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };

  /* ---------- Branch: bark built from hundreds of strokes, two-lobed leaves like the tree in the kiss photos ---------- */
  function branch(cv) {
    const W = cv.clientWidth, H = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1), g = cv.getContext('2d'), R = seeded(29), rr = (a, b) => a + R() * (b - a), pick = a => a[R() * a.length | 0];
    cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); g.lineCap = g.lineJoin = 'round';
    const S = Math.max(.62, Math.min(1.15, W / 1250));
    const y = x => { const u = x / W; return H * (.44 + .06 * Math.sin(u * 3.5 + .4) + .02 * Math.sin(u * 10 + 1)); };
    const th = x => S * (20 - 11 * Math.max(0, Math.min(1, x / W)) + 1.6 * Math.sin(x / 37));
    const GREENS = ['#4d602c', '#5d7238', '#71864a', '#86995a', '#9aa96b', '#a9ac7d', '#66763a'];
    function leaf(x, yy, a, s) {
      g.save(); g.translate(x, yy); g.rotate(a); const c = pick(GREENS);
      g.strokeStyle = '#6d6a3c'; g.lineWidth = 1.1 * S; g.beginPath(); g.moveTo(0, 0); g.lineTo(s * .24, 0); g.stroke(); g.translate(s * .22, 0); g.scale(1, rr(.62, 1));
      const lobe = k => { g.moveTo(0, 0); g.bezierCurveTo(s * .02, k * s * .5, s * .72, k * s * .66, s * .98, k * s * .26); g.bezierCurveTo(s * 1.03, k * s * .12, s * .9, k * s * .05, s * .76, 0); };
      g.globalAlpha = rr(.86, 1); g.fillStyle = c; g.beginPath(); lobe(-1); lobe(1); g.fill();
      g.fillStyle = 'rgba(255,246,214,.17)'; g.beginPath(); lobe(-1); g.fill(); g.fillStyle = 'rgba(38,48,20,.13)'; g.beginPath(); lobe(1); g.fill();
      g.strokeStyle = 'rgba(240,238,200,.5)'; g.lineWidth = .8; g.beginPath(); g.moveTo(0, 0); g.lineTo(s * .74, 0); [-1, 1].forEach(k => { g.moveTo(s * .03, 0); g.quadraticCurveTo(s * .35, k * s * .2, s * .82, k * s * .2); g.moveTo(s * .02, 0); g.quadraticCurveTo(s * .22, k * s * .36, s * .6, k * s * .42); }); g.stroke();
      g.globalAlpha = 1; g.strokeStyle = 'rgba(46,57,33,.45)'; g.lineWidth = .8; g.beginPath(); lobe(-1); lobe(1); g.stroke(); g.restore();
    }
    const late = [];
    function twig(x, yy, a, len, w, deep) {
      const n = Math.max(4, len / 6 | 0), bend = rr(-.035, .035); let px = x, py = yy;
      for (let i = 0; i < n; i++) {
        const k = 1 - i / n; a += bend + rr(-.09, .09); const nx = px + Math.cos(a) * 6, ny = py + Math.sin(a) * 6;
        g.strokeStyle = '#54442b'; g.lineWidth = Math.max(1, w * k); g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke();
        g.strokeStyle = 'rgba(176,150,104,.55)'; g.lineWidth = Math.max(.5, w * k * .3); g.beginPath(); g.moveTo(px - 1, py - w * k * .2); g.lineTo(nx - 1, ny - w * k * .2); g.stroke();
        px = nx; py = ny;
        if (i > 1 && R() < .62) { const f = [px, py, a + pick([-1, 1]) * rr(.45, 1.25), S * rr(21, 38)]; R() < .5 ? leaf(...f) : late.push(f); }
        if (deep && i > n * .3 && R() < .2) twig(px, py, a + pick([-1, 1]) * rr(.45, .85), len * k * .7, w * k * .7, deep - 1);
      }
      late.push([px, py, a, S * rr(24, 38)], [px, py, a + .7, S * rr(18, 30)], [px, py, a - .7, S * rr(18, 30)]);
    }
    const count = Math.max(6, Math.round(W / 105));
    for (let i = 0; i < count; i++) { const x = W * ((i + rr(.1, .9)) / count), up = R() < .7; twig(x, y(x) + (up ? -1 : 1) * th(x) * .5, (up ? -1 : 1) * rr(.55, 1.5) + rr(-.2, .2), H * (up ? rr(.2, .36) : rr(.08, .16)), S * rr(4, 8), 1); }
    // Limb
    g.fillStyle = '#5b4a30'; g.beginPath(); for (let x = -20; x <= W + 20; x += 7) g.lineTo(x, y(x) - th(x) * rr(.92, 1.06)); for (let x = W + 20; x >= -20; x -= 7) g.lineTo(x, y(x) + th(x) * rr(.92, 1.08)); g.closePath(); g.fill();
    for (let i = 0; i < W * .55; i++) {
      const t = rr(-.95, .95), sx = rr(-40, W), L = rr(26, 170), c = t < -.45 ? pick(['#b99d6d', '#a58a5b', '#c4ab7d']) : t < .3 ? pick(['#8a7048', '#7a623e', '#95794f', '#6a5535']) : pick(['#463722', '#3b2f1d', '#574528']);
      g.strokeStyle = c; g.globalAlpha = rr(.28, .72); g.lineWidth = rr(.6, 2.1) * S; g.beginPath(); let o = 0; for (let x = sx; x < sx + L; x += 9) { o += rr(-.045, .045); g.lineTo(x, y(x) + (t + o) * th(x)); } g.stroke();
    }
    g.globalAlpha = 1;
    [.17, .46, .79].forEach(u => { const x = W * u, r = th(x) * .5; for (let k = 0; k < 4; k++) { g.strokeStyle = k % 2 ? 'rgba(180,152,106,.6)' : 'rgba(50,38,22,.75)'; g.lineWidth = 1.4 * S; g.beginPath(); g.ellipse(x + rr(-1, 1), y(x) + rr(-1, 1), r * (1.35 - k * .3), r * (.8 - k * .19), .1, 0, TAU); g.stroke(); } });
    late.forEach(f => leaf(...f));
    return { y, th };
  }

  /* ---------- Inked drawings: colour sits slightly off the line, like a hand-pulled print ---------- */
  const INK = 'fill="none" stroke="#2e3921" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"', off = s => `<g transform="translate(2 1.7)">${s}</g>`;
  const HEART = 'M50 88C20 65 7 47 9 29 11 11 36 4 50 26 64 4 89 11 91 29 93 47 80 65 50 88Z';
  const heart = (x, y, s, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s}) translate(-50 -46)"><path transform="translate(4 3)" d="${HEART}" fill="#8fa15c"/><path d="M16 40L38 14M15 54L52 20M24 62L74 13M33 70L88 20M42 79L90 36M54 82L86 54" fill="none" stroke="#5f7437" stroke-width="5" stroke-linecap="round"/><path d="${HEART}" fill="none" stroke="#2e3921" stroke-width="${Math.min(7, 2.2 / s)}" stroke-linejoin="round"/></g>`;
  const PET = 'M0 0C-17-14-17-44 0-62 17-44 17-14 0 0Z';
  const flower = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${[[-74, .92, '#f3c4bb'], [74, .92, '#f3c4bb'], [-48, 1, '#eeb0a6'], [48, 1, '#eeb0a6'], [-23, 1.03, '#e8a297'], [23, 1.03, '#e8a297'], [0, 1.02, '#e59f95']].map(([a, k, c]) => `<g transform="rotate(${a}) scale(${k})"><path transform="translate(2.5 2)" d="${PET}" fill="${c}"/><path d="${PET}" ${INK}/><path d="M0-8V-34M-5-12Q-8-26-4-40M5-12Q8-26 4-40" fill="none" stroke="#b9675f" stroke-width="1.1" stroke-linecap="round" opacity=".75"/></g>`).join('')}</g>`;
  const bud = (x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 62Q4 30 0 0" ${INK}/>${[[-14, '#eeb0a6'], [14, '#eeb0a6'], [0, '#e59f95']].map(([a, c]) => `<g transform="rotate(${a})"><path transform="translate(2.5 2)" d="${PET}" fill="${c}"/><path d="${PET}" ${INK}/></g>`).join('')}</g>`;
  const lily = (x, y, w) => `<g transform="translate(${x} ${y}) scale(${w})">${off('<path d="M0 0L38-10C20-19-34-18-40-3-44 13 30 17 42 1Z" fill="#8fa15c"/>')}<path d="M0 0L38-10C20-19-34-18-40-3-44 13 30 17 42 1ZM0 0L-30-6M0 0L-24 8M0 0L8 11M0 0L4-14" ${INK}/></g>`;

  const BODY = 'M60 10C83 9 93 29 91 50 101 67 103 93 92 109 83 120 37 120 28 109 17 93 19 67 29 50 27 29 38 11 60 10Z';
  const FRONT = 'M60 33C67 23 83 27 82 42 82 52 77 58 73 62 85 75 86 97 78 107 70 113 50 113 42 107 34 97 36 75 47 62 43 58 38 52 38 42 38 27 53 23 60 33Z';
  function pengu({ l = 'down', r = 'down', eyes = 'dot', extra = '', behind = '' } = {}) {
    const W = { down: s => s < 0 ? 'M27 62C14 72 10 90 16 101 24 97 29 84 31 72' : 'M93 62C106 72 110 90 104 101 96 97 91 84 89 72', up: s => s < 0 ? 'M29 64C18 58 9 44 9 30 20 33 30 45 34 56' : 'M91 64C102 58 111 44 111 30 100 33 90 45 86 56', hold: s => s < 0 ? 'M28 66C26 80 38 91 53 91 50 82 41 74 37 66' : 'M92 66C94 80 82 91 67 91 70 82 79 74 83 66' };
    const wing = (k, s) => off(`<path d="${W[k](s)}" fill="#454f38"/>`) + `<path d="${W[k](s)}" ${INK}/>`;
    const E = { dot: '<circle cx="50" cy="43" r="3.3" fill="#2e3921"/><circle cx="70" cy="43" r="3.3" fill="#2e3921"/>', smile: `<path d="M45 44Q50 38 55 44M65 44Q70 38 75 44" ${INK}/>`, up: '<circle cx="51" cy="39" r="3.3" fill="#2e3921"/><circle cx="71" cy="39" r="3.3" fill="#2e3921"/>' }[eyes];
    const hold = l === 'hold' || r === 'hold';
    return `${behind}${off('<path d="M38 113C28 113 26 122 34 122L54 122C58 116 48 112 38 113ZM82 113C92 113 94 122 86 122L66 122C62 116 72 112 82 113Z" fill="#d9ab6c"/>')}<path d="M38 113C28 113 26 122 34 122L54 122C58 116 48 112 38 113ZM82 113C92 113 94 122 86 122L66 122C62 116 72 112 82 113Z" ${INK}/>
      ${hold ? '' : wing(l, -1) + wing(r, 1)}${off(`<path d="${BODY}" fill="#454f38"/>`)}<path d="${BODY}" ${INK}/><path d="M36 24Q42 16 51 14M30 78Q27 90 31 100M33 72Q31 76 30 80" fill="none" stroke="#8d987a" stroke-width="1.5" stroke-linecap="round"/><path d="${FRONT}" fill="#fbf3e2" stroke="#2e3921" stroke-width="1.7"/>
      ${E}<path d="M55 50Q60 46 66 50 61 57 55 50Z" fill="#d9ab6c" stroke="#2e3921" stroke-width="1.6" stroke-linejoin="round"/><path d="M41 50l4-2M42 53l5-3M75 48l4 2M74 51l5 2" stroke="#e59f95" stroke-width="2.2" stroke-linecap="round"/>
      ${off('<path d="M33 60Q60 74 88 60L89 69Q60 84 31 69ZM74 70L84 68 88 95 78 97Z" fill="#8fa15c"/>')}<path d="M33 60Q60 74 88 60L89 69Q60 84 31 69ZM74 73L84 70 88 95 78 97ZM79 90l1 6M83 89l1 6M41 66l-1 6M50 70l-1 6M60 71v6M69 70l1 6" ${INK} style="stroke-width:1.8"/>${extra}${hold ? wing(l, -1) + wing(r, 1) : ''}<path d="M56 11Q53 4 48 3M60 10Q60 3 63 0" ${INK} style="stroke-width:1.9"/>`;
  }
  const ART = {
    balloon: ['-4 -84 150 210', pengu({ r: 'up', eyes: 'up', behind: `<path d="M110 32Q118 6 108-22" ${INK} style="stroke-width:1.5"/>${heart(108, -50, .62, 6)}` })],
    gift: ['0 -6 120 132', pengu({ l: 'hold', r: 'hold', eyes: 'smile', extra: flower(60, 100, .5) })],
    wave: ['0 -6 120 132', pengu({ l: 'up', eyes: 'smile' })],
    love: ['0 -6 120 132', pengu({ l: 'hold', r: 'hold', extra: heart(60, 84, .34, -4) })],
    look: ['0 -6 120 132', pengu({ eyes: 'up' })],
    lotus: ['0 0 200 130', lily(52, 108, .95) + lily(150, 112, .8) + bud(166, 52, .6, 9) + flower(96, 104, 1.28)],
    pond: ['0 0 170 110', lily(44, 92, .85) + flower(78, 88, 1) + lily(128, 96, .7) + heart(140, 34, .2, 14)],
    hearts: ['0 0 130 130', heart(46, 76, .74, -12) + heart(100, 34, .38, 14) + heart(108, 100, .24, -8)],
    heart: ['0 0 100 96', heart(50, 47, .92, 8)],
    trail: ['0 0 90 190', heart(30, 30, .34, -14) + heart(62, 82, .5, 10) + heart(26, 142, .62, -8)]
  };
  /* where: section, what, laptop position, phone position (left out = hidden there) */
  const PLACES = [
    ['.main', 'balloon', 'right:4.5%;top:9%;width:13.5vw'], ['.main', 'hearts', 'right:15%;top:36%;width:7vw', 'left:9%;top:calc(50% + 2.6vh);width:50px'],
    ['.main', 'lotus', 'left:5%;bottom:9%;width:17vw', 'right:7%;top:calc(50% + 1.8vh);width:104px'], ['.main', 'heart', 'left:17%;bottom:34%;width:3.6vw'],
    ['.her', 'wave', 'right:19%;top:4%;width:10vw', 'left:5%;top:33.5%;width:82px'], ['.her', 'trail', 'right:8%;top:3.4%;width:6vw', 'left:8%;top:43%;width:40px'],
    ['.her', 'gift', 'left:7%;bottom:9%;width:12.5vw', 'right:5%;bottom:13%;width:76px'], ['.her', 'lotus', 'right:7%;bottom:6.5%;width:19vw', 'right:4%;bottom:6.5%;width:88px'],
    ['.her', 'hearts', 'right:15%;bottom:21%;width:8vw', 'right:7%;bottom:23%;width:54px'], ['.her', 'heart', 'left:3.4%;top:52%;width:3.4vw'],
    ['.things', 'love', 'right:9%;top:2.6%;width:10vw', 'right:7%;top:1.1%;width:62px'], ['.things', 'heart', 'right:21%;top:5%;width:3.4vw'],
    ['.promises', 'pond', 'left:6%;bottom:13%;width:19vw', 'right:6%;bottom:2.5%;width:104px'], ['.promises', 'look', 'left:25%;bottom:15%;width:8.5vw'],
    ['.videos', 'hearts', 'left:7%;bottom:3.2%;width:7vw'], ['.videos', 'pond', 'left:38%;bottom:1.6%;width:11vw'],
    ['.photos .stage', 'lotus', 'left:22.3%;bottom:54px;width:84px', 'left:3%;bottom:62px;width:96px'], ['.photos .stage', 'gift', 'right:17.5%;bottom:54px;width:104px', 'right:4%;bottom:58px;width:66px'], ['.photos .stage', 'heart', 'right:25.2%;bottom:150px;width:32px', 'right:23%;bottom:92px;width:22px']
  ];
  function plant(onTap) {
    document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="rough" x="-6%" y="-6%" width="112%" height="112%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.4" xChannelSelector="R" yChannelSelector="G"/></filter></svg>');
    const wide = matchMedia('(min-aspect-ratio:1/1) and (min-width:800px)');
    const items = PLACES.map(([q, k, big, small], i) => { const e = document.createElement('div'), [vb, art] = ART[k]; e.className = 'ink'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = `<svg viewBox="${vb}" style="animation-delay:${-i * 1.3}s"><g filter="url(#rough)">${art}</g></svg>`; document.querySelector(q).append(e); if (onTap) e.addEventListener('click', () => { e.classList.remove('hop'); void e.offsetWidth; e.classList.add('hop'); onTap(e); }); return { e, big, small }; });
    const lay = () => items.forEach(({ e, big, small }) => { e.style.cssText = wide.matches ? big : small || 'display:none'; }); lay(); wide.addEventListener('change', lay);
  }
  const perch = () => { const [vb, art] = ['0 -6 120 132', pengu({ l: 'up', eyes: 'dot' })]; return `<svg viewBox="${vb}"><g filter="url(#rough)">${art}</g></svg>`; };
  return { branch, plant, perch };
})();
