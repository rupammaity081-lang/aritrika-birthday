/* 3D lotus, penguin, heart and Meghalaya island. If this file or WebGL fails, the flat drawings stay. */
(async () => {
  const T = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js');
  const R = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  R.setPixelRatio(1); R.setClearColor(0, 0); R.setScissorTest(true);
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const C = c => new T.Color(c), TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t;
  const step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const mat = (color, rough = .75, more) => new T.MeshStandardMaterial({ color, roughness: rough, ...more });
  const mesh = (g, m, p, s, parent) => { const o = new T.Mesh(g, m); if (p) o.position.set(...p); if (s) o.scale.set(...s); o.castShadow = o.receiveShadow = true; if (parent) parent.add(o); return o; };

  /* ---------- Detail level: full on computers, lighter on phones ---------- */
  const PHONE = innerWidth < 800 || matchMedia('(pointer:coarse)').matches, Q = n => Math.max(6, Math.round(n * (PHONE ? .55 : 1)));
  const h3 = (x, y, z) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1440670441); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const n3 = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = t => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y), w = f(z - Z);
    return lerp(lerp(lerp(h3(X, Y, Z), h3(X + 1, Y, Z), u), lerp(h3(X, Y + 1, Z), h3(X + 1, Y + 1, Z), u), v), lerp(lerp(h3(X, Y, Z + 1), h3(X + 1, Y, Z + 1), u), lerp(h3(X, Y + 1, Z + 1), h3(X + 1, Y + 1, Z + 1), u), v), w); };
  const fbm = (x, y, z, o = 4) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * (n3(x, y, z) - .5); x = x * 2.03 + 9.1; y = y * 2.03 + 3.7; z = z * 2.03 + 5.3; a *= .5; } return s * 2; };
  /* Move every vertex of a shape, and optionally colour it */
  const sculpt = (g, fn) => { const p = g.attributes.position, v = new T.Vector3(), c = new T.Color(), col = []; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.set('#ffffff'); fn(v, c, i); p.setXYZ(i, v.x, v.y, v.z); col.push(c.r, c.g, c.b); } g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; };
  const ball = new T.SphereGeometry(1, Q(96), Q(64));
  /* Soft studio light for reflections */
  const env = (() => { const s = new T.Scene(); s.add(new T.Mesh(sculpt(new T.SphereGeometry(20, 32, 24), (v, c) => { c.set('#7d8a5c').lerp(C('#fff3de'), step(-8, 14, v.y)); }), new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
    [[-8, 9, 7, 5], [9, 5, 4, 3], [0, 6, -11, 4]].forEach(([x, y, z, r]) => { const m = new T.Mesh(new T.PlaneGeometry(r, r), new T.MeshBasicMaterial({ color: new T.Color(5, 4.7, 4.2), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); });
    const g = new T.PMREMGenerator(R), t = g.fromScene(s, .03).texture; g.dispose(); return t; })();
  /* Fine fuzz for plush fabric */
  const fuzz = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 9000; i++) { const g = Math.random() * 255 | 0; x.strokeStyle = `rgba(${g},${g},${g},.5)`; const a = Math.random() * 256, b = Math.random() * 256; x.beginPath(); x.moveTo(a, b); x.lineTo(a + Math.random() * 3 - 1.5, b + 4); x.stroke(); } const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(7, 5); return t; })();
  const plush = more => new T.MeshPhysicalMaterial({ roughness: .92, sheen: .55, sheenRoughness: .55, sheenColor: C('#b9bfa2'), bumpMap: fuzz, bumpScale: 1.4, envMapIntensity: .5, ...more });

  /* ---------- Views: each one draws onto its own small canvas ---------- */
  const views = []; let px = 0, py = 0, sxp = 0, syp = 0;
  addEventListener('pointermove', e => { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  function view(host, cam, dusk, build) {
    const cv = document.createElement('canvas'); cv.className = 'v3d'; cv.setAttribute('aria-hidden', 'true'); host.append(cv); host.classList.add('on3d');
    const scene = new T.Scene(); scene.environment = env; scene.environmentIntensity = dusk ? .4 : .5; const sun = new T.DirectionalLight(dusk ? '#f6e2c4' : '#fff1d8', dusk ? 2.1 : 2.7);
    scene.add(new T.HemisphereLight(dusk ? '#cdd6a8' : '#fff8ea', dusk ? '#39472a' : '#9aa573', dusk ? 1.25 : 1.45));
    sun.position.set(-4, 7, 6); sun.castShadow = true; sun.shadow.mapSize.setScalar(PHONE ? 1024 : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 5; Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 24 }); scene.add(sun);
    const v = { host, cv, x: cv.getContext('2d'), scene, cam, on: false, born: 0 }; v.tick = build(scene, cam, v); views.push(v);
    new IntersectionObserver(([e]) => { v.on = e.isIntersecting; if (v.on) run(); }, { rootMargin: '10%' }).observe(cv); return v;
  }
  let running = false, dpr = Math.min(devicePixelRatio || 1, innerWidth < 800 ? 2 : 1.5), prev = 0, slow = 0, RW = 2, RH = 2;
  function run() { if (!running) { running = true; prev = 0; requestAnimationFrame(frame); } }
  function frame(now) {
    const live = views.filter(v => v.on && !v.dead); if (!live.length) { running = false; return; }
    if (prev && now - prev > 34 && now - prev < 300) { if (++slow > 25 && dpr > .8) { dpr *= .8; slow = 0; } } else if (slow) slow -= .5; prev = now;
    sxp += (px - sxp) * .06; syp += (py - syp) * .06; const t = calm ? 2 : now / 1000;
    live.forEach(v => {
      const cw = v.cv.clientWidth, ch = v.cv.clientHeight; if (!cw || !ch) return; const w = Math.round(cw * dpr), h = Math.round(ch * dpr);
      if (v.cv.width !== w || v.cv.height !== h) { v.cv.width = w; v.cv.height = h; } else v.x.clearRect(0, 0, w, h);
      if (w > RW || h > RH) { RW = Math.max(RW, w); RH = Math.max(RH, h); R.setSize(RW, RH, false); }
      v.cam.aspect = cw / ch; if (v.host.className === 'art' || v.host.classList.contains('art')) v.cam.zoom = Math.min(1, cw / ch / 1.18); v.cam.updateProjectionMatrix();
      const r = v.host.getBoundingClientRect(); v.tick(t, calm ? 1 : clamp((innerHeight * .95 - r.top - r.height * .2) / (innerHeight * .55)), r, cw / ch);
      R.setViewport(0, 0, w, h); R.setScissor(0, 0, w, h); R.render(v.scene, v.cam); v.tris = R.info.render.triangles; v.x.drawImage(R.domElement, 0, RH - h, w, h, 0, 0, w, h);
    });
    if (calm) { running = false; return; }
    requestAnimationFrame(frame);
  }
  const lens = (fov, x, y, z) => { const c = new T.PerspectiveCamera(fov, 1, .1, 60); c.position.set(x, y, z); return c; };

  const pause = () => new Promise(r => setTimeout(r, 40)), clock = [], lap = n => clock.push(n + ' ' + Math.round(performance.now()));
  document.documentElement.classList.add('g3');
  /* ---------- Lotus: 44 veined petals, seed pod and stamens ---------- */
  function petalGeo(L, W, pale, deep, fine = 1) {
    const g = new T.PlaneGeometry(1, 1, Q(22 * fine), Q(40 * fine)), a = C(pale), b = C(deep);
    return sculpt(g, (p, c) => {
      const u = p.y + .5, v = p.x * 2, f = Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(u, .74))), .8), vein = Math.pow(Math.abs(Math.cos(v * 13)), 10) * (1 - Math.abs(v) * .6) * step(0, .15, u) * step(1, .75, u);
      const wave = Math.sin(u * 15 + v * 3) * .012 * v * v;
      p.set(v * W * f * .5, u * L, -v * v * f * W * .36 + L * .21 * Math.sin(Math.PI * u * .9) - L * .13 * u * u - (1 - v * v) * .03 * Math.exp(-v * v * 60) * f + vein * .007 + wave);
      c.copy(a).lerp(b, step(.1, 1, u) * (.72 + .28 * (1 - v * v)) + vein * .16);
    });
  }
  const RINGS = [[12, 1.52, .72, 1.4, '#f4c4bc', '#e79a92', .1], [11, 1.42, .7, 1.1, '#f3bfb7', '#e5958d', .095], [9, 1.28, .66, .8, '#f1b9b1', '#e28e87', .08], [7, 1.1, .58, .52, '#eeb1a9', '#dd8680', .065], [5, .9, .48, .27, '#eaa79f', '#d67d77', .05]]
    .map(r => ({ n: r[0], open: r[3], r: r[6], geo: petalGeo(r[1], r[2], r[4], r[5]) }));
  const petalMat = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .5, side: T.DoubleSide, emissive: '#e88f94', emissiveIntensity: .2, sheen: .5, sheenRoughness: .4, sheenColor: C('#ffd9d2'), envMapIntensity: .5 });
  const podGeo = sculpt(new T.CylinderGeometry(.24, .1, .32, Q(64), Q(12)), (p, c) => { const r = Math.hypot(p.x, p.z); if (p.y > .15) p.y += .02 * Math.cos(r * 9); c.set('#c3c98a').lerp(C('#9aa65e'), step(.1, -.16, p.y)); });
  const podMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .7 }), seedMat = mat('#8c9a50', .5), stamMat = mat('#f3dca2', .6);
  const seedGeo = new T.SphereGeometry(.024, Q(18), Q(14)), stamGeo = new T.CapsuleGeometry(.0085, .3, 6, Q(12)), tipGeo = new T.CapsuleGeometry(.017, .05, 6, Q(12));
  function lotus() {
    const g = new T.Group(), o3 = new T.Object3D(), m = new T.Matrix4(), yaw = new T.Matrix4(), many = (geo, mt, n) => { const i = new T.InstancedMesh(geo, mt, n); i.castShadow = true; i.frustumCulled = false; g.add(i); return i; }, heartOf = new T.Group(); g.add(heartOf);
    const rings = RINGS.map(r => many(r.geo, petalMat, r.n));
    mesh(podGeo, podMat, [0, .22, 0], null, g);
    const seeds = many(seedGeo, seedMat, 13), stam = many(stamGeo, stamMat, 54), tips = many(tipGeo, stamMat, 54);
    for (let i = 0; i < 13; i++) { const a = i * 2.4, r = Math.sqrt(i / 13) * .2; o3.position.set(Math.cos(a) * r, .392, Math.sin(a) * r); o3.rotation.set(0, 0, 0); o3.updateMatrix(); seeds.setMatrixAt(i, o3.matrix); }
    for (let i = 0; i < 54; i++) { const a = i / 54 * TAU, k = i % 3, r = .26 + k * .035, y = .27 - k * .03; o3.rotation.set(Math.sin(a) * (.3 + k * .16), 0, -Math.cos(a) * (.3 + k * .16)); o3.position.set(Math.cos(a) * r, y, Math.sin(a) * r); o3.updateMatrix(); stam.setMatrixAt(i, o3.matrix); o3.translateY(.18); o3.updateMatrix(); tips.setMatrixAt(i, o3.matrix); }
    heartOf.add(stam, tips);
    g.open = (o, t = 0) => { const w = step(.25, .9, o); heartOf.scale.set(.25 + .75 * w, .5 + .5 * w, .25 + .75 * w); RINGS.forEach((r, k) => { const e = step(0, 1, clamp(o * 1.4 - k * .1)), im = rings[k];
      for (let i = 0; i < r.n; i++) { const j = h3(i, k, 3) - .5; o3.position.set(0, 0, r.r); o3.rotation.set(lerp(.02 + .011 * (4 - k), r.open + j * .16, e) + Math.sin(t * .9 + i + k) * .016 * e, 0, j * .1 * e); o3.scale.setScalar(1 + j * .09 * e); o3.updateMatrix(); yaw.makeRotationY((i + k * .5) / r.n * TAU + j * .07 * e); im.setMatrixAt(i, m.multiplyMatrices(yaw, o3.matrix)); }
      im.instanceMatrix.needsUpdate = true; }); };
    g.open(1); return g;
  }

  /* Cover: a bud that blooms when tapped */
  const gateEl = $('.gate .bud');
  const gv = view(gateEl, lens(30, 0, 2.6, 7.2), true, (sc, cam, v) => { const f = lotus(); f.position.y = -.65; sc.add(f); cam.lookAt(0, .1, 0); let at = 0;
    return t => { const go = $('.gate').classList.contains('go'); if (go && !at) at = t; const k = at ? clamp((t - at) / 1.3) : 0; f.open(k, t); f.rotation.y = t * .25 + k * 1.6; f.rotation.z = Math.sin(t * .8) * .05; f.rotation.x = syp * .12; f.scale.setScalar(1.12 + Math.sin(t * 1.6) * .025 + k * .1); if (at && t - at > 3) v.dead = true; }; });

  lap('cover'); await pause();
  /* ---------- Penguin: one sculpted plush body, knitted scarf ---------- */
  const INK = C('#23291d'), MILK = C('#fbf3e2');
  const bodyGeo = sculpt(new T.SphereGeometry(1, Q(220), Q(160)), (p, c) => { const n = p.clone(), pear = 1 + .1 * -n.y - .05 * n.y * n.y; const d = Math.sqrt((n.x / .74) ** 2 + ((n.y + .1) / .86) ** 2), belly = n.z > 0 ? step(1.02, .95, d) : 0;
    p.set(n.x * .95 * pear, n.y * 1.12, n.z * .88 * pear + belly * .035); if (n.z < 0) p.z -= .12 * Math.exp(-((n.y + .72) ** 2 * 22 + n.x * n.x * 14)); c.copy(INK).lerp(MILK, belly); });
  const headGeo = sculpt(new T.SphereGeometry(1, Q(200), Q(150)), (p, c) => { const n = p.clone(), d = Math.min(Math.hypot((n.x - .37) / .43, (n.y + .06) / .52), Math.hypot((n.x + .37) / .43, (n.y + .06) / .52), Math.hypot(n.x / .5, (n.y + .32) / .3)), face = n.z > 0 ? step(1.02, .94, d) : 0;
    const cheek = Math.exp(-((Math.abs(n.x) - .56) ** 2 + (n.y + .3) ** 2) * 14) * (n.z > 0 ? 1 : 0); p.set(n.x * .82, n.y * .76, n.z * .76 + face * .02).multiplyScalar(1 + cheek * .05); c.copy(INK).lerp(MILK, face); });
  const knit = (u, v) => Math.abs(Math.sin(u + Math.sin(v) * 1.1)) * .028;
  const scarfGeo = (() => { const g = new T.TorusGeometry(.63, .16, Q(56), Q(360)), uv = g.attributes.uv, n = g.attributes.normal; return sculpt(g, (p, c, i) => { const k = knit(uv.getX(i) * 170, uv.getY(i) * TAU * 7); p.x += n.getX(i) * k; p.y += n.getY(i) * k; p.z += n.getZ(i) * k; c.set('#66783a').lerp(C('#8fa15c'), k / .028); }); })();
  const tailGeo = (() => { const g = new T.CapsuleGeometry(.14, .5, Q(16), Q(56), Q(60)), n = g.attributes.normal; return sculpt(g, (p, c) => { const s = Math.sign(p.z || 1), k = knit(p.y * 62, p.x * 44); p.z = p.z * .42 + s * k * .7; c.set('#5f7135').lerp(C('#869853'), k / .028); }); })();
  await pause();
  const wingGeo = sculpt(new T.SphereGeometry(1, Q(90), Q(80)), (p, c) => { const k = p.y; p.set(p.x * .15 * (1 + .25 * k), p.y * .64, p.z * .32 * (1 - .22 * Math.max(0, -k)) + (k < 0 ? k * k * .1 : 0)); c.copy(INK); });
  const footGeo = sculpt(new T.SphereGeometry(1, Q(90), Q(60)), (p, c) => { const toes = p.z > 0 ? (Math.abs(Math.cos(p.x * 4.6)) - .5) * .3 * p.z : 0; p.set(p.x * .29, p.y * .085, p.z * .36 * (1 + toes)); c.set('#dcae6c').lerp(C('#c8955a'), step(0, -.08, p.y)); });
  const beakGeo = sculpt(new T.SphereGeometry(1, Q(64), Q(48)), (p, c) => { const k = Math.max(0, p.z); p.set(p.x * .15 * (1 - k * .55), p.y * .085 * (1 - k * .4) - k * k * .035, p.z * .2); c.set('#e0b272').lerp(C('#b98248'), Math.exp(-((p.y + .008) ** 2) * 9000) * .6); });
  function penguin(hug) {
    const g = new T.Group(), b = new T.Group(), vc = { vertexColors: true }, fur = plush(vc), wool = new T.MeshStandardMaterial({ ...vc, roughness: .96 }), horn = new T.MeshPhysicalMaterial({ ...vc, roughness: .42, clearcoat: .3 }), glass = new T.MeshPhysicalMaterial({ color: '#0f120b', roughness: .08, clearcoat: 1 });
    g.add(b); mesh(bodyGeo, fur, null, null, b);
    const head = new T.Group(); head.position.y = 1.32; b.add(head); mesh(headGeo, fur, null, null, head);
    const blushMat = new T.MeshStandardMaterial({ color: '#eda49a', roughness: 1, transparent: true, opacity: .85 });
    [-1, 1].forEach(s => {
      const bl = mesh(ball, blushMat, [s * .52, -.21, .575], [.115, .075, .035], head); bl.rotation.y = s * .72; bl.castShadow = false;
      if (hug) { const e = mesh(new T.TorusGeometry(.088, .02, Q(20), Q(60), Math.PI), glass, [s * .29, .02, .735], null, head); e.rotation.set(-.1, s * .32, 0); }
      else { const e = new T.Group(); e.position.set(s * .29, .05, .705); e.rotation.y = s * .3; mesh(ball, glass, null, [.088, .105, .055], e); mesh(ball, new T.MeshBasicMaterial({ color: '#fff' }), [-s * .012 + .02, .042, .047], [.024, .026, .014], e); mesh(ball, new T.MeshBasicMaterial({ color: '#cfd6b4' }), [-.028, -.038, .046], [.012, .012, .008], e); head.add(e); (g.eyes = g.eyes || []).push(e); }
      mesh(footGeo, horn, [s * .35, -1.08, .4], null, b).rotation.y = s * .22;
    });
    mesh(beakGeo, horn, [0, -.13, .8], null, head);
    [[-.05, .3], [.015, .05], [.07, -.22]].forEach(([x, r], i) => { const c = new T.CatmullRomCurve3([[x * .4, .72, 0], [x * .8, .86, -.02], [x * 2 + .02, .96 - i * .02, .05]].map(v => new T.Vector3(...v))); mesh(new T.TubeGeometry(c, Q(24), .016, Q(12)), mat('#23291d', .9), null, null, head); });
    const scarf = mesh(scarfGeo, wool, [0, .79, .02], [1, .94, 1], b); scarf.rotation.x = Math.PI / 2 - .06;
    const tail = mesh(tailGeo, wool, [-.36, .4, .87], null, b); tail.rotation.set(-.14, -.1, -.12); const fr = mat('#77894a', .96);
    for (let i = 0; i < 9; i++) mesh(new T.CapsuleGeometry(.013, .1, 6, Q(14)), fr, [-.112 + i * .028, -.43 - Math.sin(i) * .012, 0], null, tail).rotation.z = Math.sin(i * 3) * .12;
    const wing = s => { const w = new T.Group(); w.position.set(s * .84, .58, 0); mesh(wingGeo, fur, [s * .06, -.52, 0], null, w); b.add(w); return w; };
    const L = wing(-1), Rr = wing(1);
    if (hug) { L.rotation.set(-1.0, .35, .28); Rr.rotation.set(-1.0, -.35, -.28); const f = lotus(); f.scale.setScalar(.5); f.position.set(0, -.18, 1.14); f.rotation.x = .35; b.add(f); g.flower = f; }
    else { L.rotation.z = -.24; Rr.rotation.z = .24; }
    g.tick = (t, wave = 0) => {
      b.rotation.z = Math.sin(t * 1.5) * .045; head.rotation.z = Math.sin(t * 1.5 + .6) * .06; const br = 1 + Math.sin(t * 2.1) * .008; b.scale.set(br, 2 - br, br);
      if (!hug) { Rr.rotation.z = lerp(.24, 2.35 + Math.sin(t * 9) * .35, wave); const k = t % 4.6; g.eyes.forEach(e => e.scale.y = k > 4.45 ? .12 : 1); }
      else g.flower.open(.8, t);
    };
    g.look = (x, y) => { head.rotation.y = x * .55; head.rotation.x = y * .3; b.rotation.y = x * .22; };
    return g;
  }

  /* ---------- Lily pad with a curled rim and raised veins ---------- */
  const blob = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 8, 64, 64, 64); g.addColorStop(0, 'rgba(24,31,14,.62)'); g.addColorStop(1, 'rgba(24,31,14,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
  const shade = r => { const m = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2), new T.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = -.06; return m; };
  function pad(r) {
    const g = new T.Group(), geo = new T.RingGeometry(.02, r, Q(320), Q(70), -Math.PI / 2 + .66, TAU - .32); geo.rotateX(-Math.PI / 2);
    sculpt(geo, (p, c) => { const d = Math.hypot(p.x, p.z) / r, a = Math.atan2(p.z, p.x), main = Math.pow(Math.abs(Math.cos(a * 8)), 90 * d + 12), side = Math.pow(Math.abs(Math.sin(d * 24 + Math.abs(Math.sin(a * 8)) * 5)), 26) * .35 * step(.2, .5, d), v = Math.max(main, side) * step(1, .9, d);
      p.y = v * .02 + step(.86, 1, d) * .1 + Math.sin(a * 5 + 1) * .035 * d * d + fbm(p.x * 2, 0, p.z * 2) * .03; c.set('#6f8543').lerp(C('#8ea35a'), clamp(.5 + fbm(p.x * 3, 1, p.z * 3))).lerp(C('#b6c582'), v * .7).lerp(C('#a98f5c'), step(.965, 1, d) * .5); });
    mesh(geo, new T.MeshPhysicalMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .5, clearcoat: .35, clearcoatRoughness: .4, envMapIntensity: .6 }), null, null, g);
    const dm = new T.MeshPhysicalMaterial({ color: '#f4f8ee', roughness: .05, transparent: true, opacity: .55, clearcoat: 1 }); [[.9, .8, .06], [-1.1, .75, .045], [1.25, -.2, .05], [-.95, -.7, .035], [.55, 1.2, .035]].forEach(([x, z, s]) => mesh(ball, dm, [x * r / 2, .06, z * r / 2], [s, s * .6, s], g));
    g.add(shade(r * 1.35)); return g;
  }

  /* ---------- Heart: fully rounded, no flat face ---------- */
  function heart() {
    const N = Q(260), M = Q(90), s = new T.Shape(); s.moveTo(0, -1.05); s.bezierCurveTo(-.5, -.62, -1.16, -.16, -1.14, .42); s.bezierCurveTo(-1.1, 1.04, -.26, 1.14, 0, .52); s.bezierCurveTo(.26, 1.14, 1.1, 1.04, 1.14, .42); s.bezierCurveTo(1.16, -.16, .5, -.62, 0, -1.05);
    const edge = s.getSpacedPoints(N), pos = [], idx = [];
    [1, -1].forEach((side, k) => { const base = pos.length / 3; for (let j = 0; j <= M; j++) { const q = j / M, r = Math.sin(q * Math.PI / 2); for (let i = 0; i < N; i++) { const e = edge[i]; pos.push(e.x * r, .02 * (1 - r) + e.y * r, side * .6 * Math.cos(q * Math.PI / 2) * (1 - .34 * Math.exp(-((e.x * r) ** 2) * 16) * step(-.15, .55, e.y * r))); } }
      for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = base + j * N + i, b = base + j * N + (i + 1) % N, c = a + N, d = b + N; k ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c); } });
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const g = new T.Group(); mesh(geo, new T.MeshPhysicalMaterial({ color: '#5a7134', roughness: .24, clearcoat: 1, clearcoatRoughness: .12, envMapIntensity: 1.1, side: T.DoubleSide }), null, null, g);
    const leafGeo = petalGeo(.6, .32, '#a9b472', '#566a33', .8), lm = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .55 });
    g.leaves = Array.from({ length: 13 }, (_, i) => { const l = mesh(leafGeo, lm, null, null, g); l.userData = { a: i / 13 * TAU, y: Math.sin(i * 2.4) * .8, r: 1.75 + (i % 3) * .16 }; l.scale.setScalar(.7 + (i % 4) * .13); return l; });
    g.tick = t => g.leaves.forEach((l, i) => { const u = l.userData, a = u.a + t * .35; l.position.set(Math.cos(a) * u.r, u.y + Math.sin(t + i) * .1, Math.sin(a) * u.r); l.rotation.set(t * .5 + i, a, i); });
    return g;
  }

  /* ---------- Floating Meghalaya: carved cliffs, forest, waterfall ---------- */
  function island() {
    const g = new T.Group(), RAD = 2.4;
    const H = (x, z, o = 5) => { const r = Math.hypot(x, z), rim = step(RAD, RAD * .74, r + fbm(x * 2, 4, z * 2, 3) * .12), flute = fbm(x * 5, 2, z * 1.2, 3) * .2;
      const cliff = 1.45 * step(.3, -.1, z + .1 * Math.sin(x * 4) - Math.abs(x) * .32 + flute), gap = 1 - .2 * Math.exp(-x * x * 14);
      const peaks = 1.0 * Math.exp(-((x + 1.15) ** 2 + (z + .75) ** 2) * 2.2) + 1.32 * Math.exp(-((x - 1.0) ** 2 + (z + .95) ** 2) * 2.0), ridge = (1 - Math.abs(fbm(x * 1.8, 7, z * 1.8, o)) * 2.2) * .2 * (peaks + .15);
      return (cliff * gap + peaks + ridge + fbm(x * 2.4, 1, z * 2.4, o) * .2 * (z < .3 ? 1 : .55) + .1) * rim; };
    const geo = new T.RingGeometry(.001, RAD, Q(340), Q(170)); geo.rotateX(-Math.PI / 2);
    const lo = C('#93a65c'), mid = C('#546a31'), hi = C('#bcc592'), rock = C('#827c62'), dark = C('#55513d');
    sculpt(geo, (p, c) => { const { x, z } = p, h = H(x, z), steep = Math.hypot(H(x + .025, z, 4) - h, H(x, z + .025, 4) - h) / .025, n = fbm(x * 7, 3, z * 7, 3); p.y = h;
      c.copy(lo).lerp(mid, step(.08, .9, h + n * .4)).lerp(hi, step(1.8, 2.7, h + n * .3)); const strata = .5 + .5 * Math.sin(h * 30 + n * 5); c.lerp(rock.clone().lerp(dark, strata * .55), step(1.7, 3.4, steep) * .92); c.multiplyScalar(1 + n * .22); });
    mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, envMapIntensity: .5 }), null, null, g);
    const under = new T.CylinderGeometry(RAD, RAD, 1, Q(300), Q(130), true);
    sculpt(under, (p, c) => { const k = .5 - p.y, a = Math.atan2(p.z, p.x), X = Math.cos(a), Z = Math.sin(a), n = fbm(X * 3.2, k * 3, Z * 3.2, 5), rg = 1 - Math.abs(fbm(X * 5, k * 1.6 + 3, Z * 5, 4)) * 2, r = RAD * Math.pow(1 - k, .72) * (1 + (n * .32 + rg * .07) * step(0, .16, k));
      p.set(X * r, -k * (1.75 + fbm(X * 2, 9, Z * 2, 3) * .7 * (1 - k)) + n * .1 * k * (1 - k), Z * r); const s = .5 + .5 * Math.sin(k * 42 + n * 9); c.set('#8a7857').lerp(C('#4c4029'), s * .6 + k * .25).lerp(C('#6f7d42'), step(.12, 0, k + n * .1)); });
    mesh(under, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide, envMapIntensity: .4 }), [0, .02, 0], null, g);
    // Waterfall, pool and spray
    const sc = document.createElement('canvas'); sc.width = 256; sc.height = 512; const sx = sc.getContext('2d'); sx.fillStyle = '#dfe8dc'; sx.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 520; i++) { sx.fillStyle = i % 2 ? 'rgba(255,255,255,.5)' : 'rgba(150,178,164,.32)'; const x = Math.random() * 256, y = Math.random() * 512, l = 40 + Math.random() * 150, w = .8 + Math.random() * 3; sx.fillRect(x, y, w, l); if (y + l > 512) sx.fillRect(x, y - 512, w, l); }
    const tex = new T.CanvasTexture(sc); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
    const topY = H(0, -.32) + .03, fallGeo = sculpt(new T.PlaneGeometry(.5, 1, Q(50), Q(160)), p => { const k = .5 - p.y, x = p.x; p.set(x * (1 + k * .4) + fbm(x * 4, k * 3, 2, 2) * .03, lerp(topY, .13, k * k * .55 + k * .45), lerp(-.34, .56, Math.pow(k, .5)) + fbm(x * 14, k * 5, 0, 3) * .06 - x * x * .5); });
    mesh(fallGeo, new T.MeshPhysicalMaterial({ map: tex, roughness: .25, side: T.DoubleSide, emissive: '#ffffff', emissiveIntensity: .02, envMapIntensity: .4 }), null, null, g);
    const poolGeo = new T.CircleGeometry(.66, Q(160)), pool = mesh(sculpt(poolGeo, p => { const a = Math.atan2(p.y, p.x), r = Math.hypot(p.x, p.y); if (r > .1) p.multiplyScalar(1 + fbm(Math.cos(a) * 2, 5, Math.sin(a) * 2, 3) * .22); }), new T.MeshPhysicalMaterial({ color: '#7fa08c', roughness: .3, clearcoat: .5, envMapIntensity: .5 }), [0, .235, .9], [1, .7, 1], g); pool.rotation.x = -Math.PI / 2;
    const sprayMat = new T.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })(), transparent: true, depthWrite: false });
    const spray = Array.from({ length: 9 }, (_, i) => { const m = new T.Mesh(new T.PlaneGeometry(.42, .42), sprayMat.clone()); m.userData.i = i; g.add(m); return m; });
    // Leafy trees: a rounded, noisy crown on a trunk
    const crown = new T.IcosahedronGeometry(1, PHONE ? 4 : 9), cp = crown.attributes.position, cn = [], cc = [], v = new T.Vector3(), c = new T.Color();
    for (let i = 0; i < cp.count; i++) { v.fromBufferAttribute(cp, i).normalize(); const n = fbm(v.x * 2.6 + 4, v.y * 2.6, v.z * 2.6, 4), y = v.y, k = 1 + n * .75; cn.push(v.x + n * v.z, v.y + .2 + n * .6, v.z - n * v.x); cp.setXYZ(i, v.x * k, v.y * k * .92, v.z * k); c.set('#37491f').lerp(C('#7f9548'), clamp(.42 + n * 1.5 + y * .35)); cc.push(c.r, c.g, c.b); }
    crown.setAttribute('normal', new T.Float32BufferAttribute(cn, 3)); crown.setAttribute('color', new T.Float32BufferAttribute(cc, 3));
    const MAX = PHONE ? 110 : 230, crowns = new T.InstancedMesh(crown, new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, envMapIntensity: .4 }), MAX), trunks = new T.InstancedMesh(new T.CylinderGeometry(.012, .022, .2, Q(14), 4), mat('#5d4a30', 1), MAX), o3 = new T.Object3D(); let n = 0;
    for (let i = 0; i < 2600 && n < MAX; i++) { const a = i * 2.39996, r = Math.sqrt(h3(i, 1, 2)) * RAD * .87, x = Math.cos(a) * r, z = Math.sin(a) * r, h = H(x, z), s = Math.hypot(H(x + .05, z) - h, H(x, z + .05) - h) / .05;
      if (s > 1.5 || h > 2.0 || (Math.abs(x) < .8 && z > -.5 && z < 1.6) || fbm(x * 1.6, 11, z * 1.6, 2) < -.12) continue; const k = .075 + h3(i, 5, 1) * .07; o3.position.set(x, h + .08, z); o3.rotation.set(0, i, 0); o3.scale.set(1, 1, 1); o3.updateMatrix(); trunks.setMatrixAt(n, o3.matrix); o3.position.y = h + .15 + k * .55; o3.scale.set(k, k * (1 + h3(i, 2, 8) * .35), k); o3.updateMatrix(); crowns.setMatrixAt(n++, o3.matrix); c.setHSL(0, 0, .82 + h3(i, 7, 7) * .3); crowns.setColorAt(n - 1, c); }
    crowns.count = trunks.count = n; crowns.castShadow = trunks.castShadow = crowns.receiveShadow = true; g.add(crowns, trunks);
    // Billowy clouds
    const cloudGeo = [1, 2, 3].map(s => sculpt(new T.SphereGeometry(1, Q(110), Q(80)), (p, col) => { const q = fbm(p.x * 1.8 + s * 7, p.y * 1.8, p.z * 1.8, 5), b = Math.abs(fbm(p.x * 3.2, p.y * 3.2 + s, p.z * 3.2, 3)); p.multiplyScalar(1 + q * .26 + b * .16); if (p.y < -.25) p.y = -.25 + (p.y + .25) * .45; }));
    const cm = mat('#f3ecdd', 1, { emissive: '#fff4e2', emissiveIntensity: .12, envMapIntensity: .6, transparent: true, opacity: .96 });
    const clouds = [[-1.75, 1.8, .7, .9], [1.65, 2.3, .3, 1.05], [.2, 2.75, -1, .8], [1.8, .75, 1.35, .55]].map(([x, y, z, s], j) => { const k = new T.Group(); [[0, 0, 0, .34], [.34, -.04, .05, .25], [-.35, -.05, 0, .24], [.12, .1, -.06, .24], [-.14, .06, .09, .22]].forEach(([a, b, d, r], i) => { mesh(cloudGeo[(i + j) % 3], cm, [a, b, d], [r * 1.12, r * .82, r], k).receiveShadow = false; }); k.position.set(x, y, z); k.scale.setScalar(s); k.userData.x = x; g.add(k); return k; });
    g.tick = t => { tex.offset.y = t * .42; clouds.forEach((k, i) => { k.position.x = k.userData.x + Math.sin(t * .25 + i * 1.9) * .4; });
      spray.forEach(m => { const q = (t * .32 + m.userData.i / 9) % 1, i = m.userData.i; m.position.set(Math.sin(i * 2.7) * .3 * (.4 + q), .22 + q * .45, .72 + Math.cos(i * 1.9) * .12 + q * .12); m.scale.setScalar(.5 + q * 1.1); m.material.opacity = Math.sin(q * Math.PI) * .55; m.rotation.y = -g.rotation.y; }); };
    return g;
  }

/* The pond: penguin on a lily pad and lotuses, seen by a camera that glides forward as you scroll */
  function pond(host, hug) {
    const D = 9, half = Math.tan(17.5 * Math.PI / 180);
    view(host, lens(35, 0, 2.2, D), hug, (sc, cam, v) => {
      const raft = new T.Group(), p = penguin(hug), pd = pad(2.0); p.position.y = 1.2; raft.add(pd, p); sc.add(raft);
      const fl = (hug ? [[-.72, .4, .58], [-.2, -3.2, .42]] : [[-.7, .55, .62], [-.14, -2.6, .42], [.94, -3.4, .36]]).map(([x, z, s]) => { const f = lotus(), g = new T.Group(); g.add(f, shade(1.9)); g.userData = { x, z, s }; sc.add(g); g.f = f; return g; });
      let hop = -9; if (hug) host.querySelector('button.raft').addEventListener('click', () => { hop = performance.now() / 1000; });
      host.addEventListener('pointerdown', e => { if (!hug && e.clientY > innerHeight * .6) hop = performance.now() / 1000; });
      return (t, o, r, asp) => {
        const wide = asp > 1, ready = document.body.classList.contains('ready') || hug; if (ready && !v.born) v.born = t;
        const age = calm ? 9 : ready ? t - v.born - (hug ? .2 : 1.5) : 0, S = clamp(-r.top / innerHeight, 0, 1);
        const pop = k => { const a = clamp((age - k) / .9); return a <= 0 ? .0001 : 1 + Math.pow(2, -9 * a) * Math.sin((a * 9 - .75) * 2.1) * -1 * (a < 1 ? 1 : 0); };
        const j = clamp((t - hop) / .75), jump = calm ? 0 : Math.sin(j * Math.PI) * (j < 1 ? 1 : 0), s = (wide ? .5 : .38) * pop(0);
        raft.position.set((wide ? .66 : .36) * half * D * asp, Math.sin(t * 1.1) * .035, -.1); raft.scale.setScalar(s); raft.rotation.z = Math.sin(t * .9) * .025;
        p.position.y = 1.2 + jump * .9; p.rotation.y = -.3 + jump * 0 + (j < 1 ? j * TAU : 0);
        p.tick(t, hug ? 0 : step(1, 1.4, age) * (1 - step(4, 4.5, age))); p.look(sxp - (wide ? .5 : .2), syp - .4);
        fl.forEach((g, i) => { const u = g.userData, d = D - u.z; g.position.set(u.x * half * d * asp, Math.sin(t * .8 + i * 2) * .04, u.z); g.scale.setScalar(u.s * (wide ? 1 : .72) * pop(.25 + i * .15)); g.rotation.y = t * .06 + i; g.f.open(clamp((age - .4 - i * .3) / 2.2), t); });
        cam.position.set(sxp * .45, 2.2 + S * .9 - syp * .12, D - S * 3.2); cam.rotation.set(-S * .12, sxp * -.02, 0);
      };
    });
  }
  await pause(); pond($('.hero'), false); lap('hero'); await pause(); pond($('.end'), true); lap('ending'); await pause();

  /* Little things */
  const [aL, aH, aP, aM] = $$('.thing .art');
  view(aL, lens(30, 0, 3.1, 7), false, (sc, cam) => { const f = lotus(); f.position.y = -.55; f.scale.setScalar(1.2); sc.add(f); cam.lookAt(0, 0, 0); return (t, o) => { f.open(o, t); f.rotation.y = t * .15 + o * 1.8 + sxp * .5; f.rotation.x = syp * .15; }; });
  await pause();
  view(aH, lens(30, 0, .5, 8), false, (sc, cam) => { const h = heart(); sc.add(h); cam.lookAt(0, 0, 0); return (t, o) => { const beat = Math.pow(Math.max(0, Math.sin(t * 3)), 8) * .05; h.scale.setScalar(lerp(.35, 1, step(0, 1, o)) + beat); h.rotation.y = (1 - o) * -4 + Math.sin(t * .6) * .4 + sxp * .5; h.rotation.x = syp * .2; h.tick(t); }; });
  await pause();
  view(aP, lens(30, 0, 1.1, 8.2), false, (sc, cam, v) => { const p = penguin(false), sh = shade(1.35); p.position.y = -.1; sh.position.y = -1.27; sc.add(p, sh); cam.lookAt(0, .3, 0); let hi = 0;
    aP.addEventListener('pointerenter', () => { hi = performance.now() / 1000; });
    return (t, o) => { if (o > .5 && !v.born) { v.born = t; hi = t; } const a = t - hi; p.tick(t, hi ? step(.1, .5, a) * (1 - step(2.6, 3.1, a)) : 0); p.look(sxp, syp); p.rotation.y = (1 - step(0, 1, o)) * -2.6 + sxp * .25; }; });
  lap('small'); await pause();
  view(aM, lens(30, 0, 3.4, 9.2), false, (sc, cam) => { const g = island(); g.scale.setScalar(.86); sc.add(g); cam.lookAt(0, .5, 0); return (t, o) => { g.tick(t); g.position.y = -.1 + Math.sin(t * .7) * .07 - (1 - o) * .8; g.rotation.y = lerp(-1.5, 0, step(0, 1, o)) + Math.sin(t * .22) * .28 + sxp * .45; g.rotation.x = syp * .08; }; });

  lap('island'); window.world3d = { clock, views, meshTriangles: () => { let n = 0; views.forEach(v => v.scene.traverse(o => { if (o.isMesh) { const g = o.geometry; n += (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); } })); return Math.round(n); } };
  if (calm) addEventListener('scroll', run, { passive: true });
  document.body.addEventListener('click', run);
  run();
})().catch(e => console.warn('3D unavailable, using flat drawings:', e));
