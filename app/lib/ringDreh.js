import * as THREE from 'three';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';

/**
 * Ring-Dreh – der Lieblingsring aus der Ring-Reise als kleine, eigenständige Bühne für den Seitenübergang.
 * Formen (composables/useLieblingsring.ts): ehering · steine · verlobung · kordel · memoire · anhaenger.
 * Profile, Steine, Fassungen, Gold, Studiolicht und Gravur „Seit 1955 ♥“ sind aus lib/ringReise.js übernommen (gleiche Werte) –
 * wer dort Form, Material oder Licht ändert, ändert es hier mit.
 * erstelleRingDreh(host) hängt ein Canvas in `host` und gibt { zeichnen(yaw), groesse(), form(id), fertig, aufraeumen() } zurück.
 * Kein eigener Render-Loop: gezeichnet wird nur, wenn der Übergang läuft. Wirft, wenn WebGL fehlt.
 */
export function erstelleRingDreh(host, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.domElement.style.width = renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  host.appendChild(renderer.domElement);
  let stopped = false;

  /* ---------- Studio-Licht (wie ringReise.js: studio() als Ersatz, dann Lichtzelt aus dem HDR) ---------- */
  function studio() {
    const env = new THREE.Scene();
    env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: 0x857d77, side: THREE.BackSide })));
    const floor = new THREE.Mesh(new THREE.CircleGeometry(20, 48), new THREE.MeshBasicMaterial({ color: 0xd8d2cb }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -6; env.add(floor);
    const box = (w, h, x, y, z, k) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k * 0.97), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
    };
    box(14, 5, 0, 9, 2, 3.2); box(3, 12, -9, 2, 3, 2.6); box(3, 12, 9, 1, -2, 2.0); box(10, 2.5, 0, -2, 10, 1.6); box(4, 8, 4, 3, -9, 1.2);
    const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(env, 0.035).texture; pm.dispose();
    return t;
  }
  function hdrEnv(d) {
    const tex = new THREE.DataTexture(d.data, d.width, d.height, d.format, d.type);
    tex.mapping = THREE.EquirectangularReflectionMapping; tex.colorSpace = THREE.LinearSRGBColorSpace;
    tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false; tex.flipY = false; tex.needsUpdate = true;
    const env = new THREE.Scene(); env.background = tex; env.backgroundIntensity = 1.3;
    const basic = (o) => { const m = new THREE.MeshBasicMaterial(o); m.toneMapped = false; return m; };
    env.add(new THREE.Mesh(new THREE.SphereGeometry(18, 48, 24), basic({ color: new THREE.Color(1.45, 1.43, 1.4), side: THREE.BackSide, transparent: true, opacity: 0.5 })));
    const sc = document.createElement('canvas'); sc.width = sc.height = 128;
    { const g = sc.getContext('2d'), gr = g.createRadialGradient(64, 64, 20, 64, 64, 64); gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
    const soft = new THREE.CanvasTexture(sc);
    const box = (w, h, x, y, z, k, dark) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic({ color: dark ? new THREE.Color(0.015, 0.012, 0.01) : new THREE.Color(k, k, k * 0.96), map: dark ? null : soft, transparent: true, opacity: dark ? 0.92 : 1, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
    box(22, 12, 0, 12, 3, 4.2); box(8, 18, -12, 3, 5, 3.4); box(8, 18, 12, 2, 2, 2.8); box(16, 6, 0, -3, 12, 2.2);
    box(2.6, 18, -5, 1, 9, 0, true); box(2.6, 18, 8, 1, 6, 0, true); box(2, 18, 2, 2, -10, 0, true); box(14, 2.2, 0, 5.5, 10, 0, true);
    const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(env, 0.012).texture; pm.dispose();
    return t;
  }
  const scene = new THREE.Scene();
  scene.environment = studio();
  // HDR ist per <link rel="preload"> (nuxt.config) meist schon im Cache
  const fertig = fetch(opts.hdri || '/hdri/studio.exr').then(r => r.arrayBuffer()).then(buf => {
    if (stopped) return; const d = new EXRLoader().parse(buf); scene.environment = hdrEnv(d);
  }).catch(() => {});

  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 60);
  cam.position.set(0, 0.55, 9); cam.lookAt(0, -0.05, 0);

  /* ---------- Ringformen (Werte wie ringReise.js) ---------- */
  const R = 1, W = 0.44, T = 0.17, N = 96, TAU = Math.PI * 2, SEG = innerWidth < 720 ? 160 : 256;
  const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function profile(R0, W0, T0, chW, chD) {                 // bombiert, Comfort Fit, optional Kanal für Steinbesatz
    const prof = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, y = -W0 / 2 + W0 * t;
      let r = R0 + 0.035 + (T0 - 0.035) * Math.pow(Math.sin(Math.PI * t), 0.55);
      if (chW) r = r + (Math.min(r, R0 + T0 - chD) - r) * sstep(chW / 2 + 0.012, chW / 2 - 0.004, Math.abs(y));
      prof.push(new THREE.Vector2(r, y));
    }
    for (let i = N; i >= 0; i--) { const t = i / N; prof.push(new THREE.Vector2(R0 - 0.025 * Math.pow(Math.sin(Math.PI * t), 0.6), -W0 / 2 + W0 * t)); }
    prof.push(prof[0].clone());
    return prof;
  }
  const lathe = (...a) => { const g = new THREE.LatheGeometry(profile(...a), SEG); g.computeVertexNormals(); return g; };
  const GOLD = { color: new THREE.Color('#e2c592'), metalness: 1, roughness: 0.07, envMapIntensity: 1.0 };
  const gold = new THREE.MeshStandardMaterial({ ...GOLD, side: THREE.DoubleSide });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x1a140e, metalness: 0.6, roughness: 0.5 });
  const ringG = new THREE.Group(); ringG.rotation.x = Math.PI / 2;   // Ringachse auf Z: steht aufrecht
  const spinG = new THREE.Group(); spinG.add(ringG);                // Drehung um die Ringachse: Fassung bzw. Steine nach oben
  const F = {};                                                      // Form-ID → Gruppe
  const neu = (id) => { const g = new THREE.Group(); g.visible = false; ringG.add(g); F[id] = g; return g; };

  /* Ehering klassisch */
  const geo = lathe(R, W, T);
  neu('ehering').add(new THREE.Mesh(geo, gold));

  /* ---------- Gravur „Seit 1955 ♥“ auf der Innenseite ---------- */
  const ENGR_U = 0.725;
  const cnv = document.createElement('canvas'); cnv.width = 4096; cnv.height = 256;
  const ctx = cnv.getContext('2d'), tex = new THREE.CanvasTexture(cnv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.wrapS = THREE.RepeatWrapping;
  F.ehering.add(new THREE.Mesh(new THREE.CylinderGeometry(R - 0.03, R - 0.03, W * 0.6, 256, 1, true), new THREE.MeshStandardMaterial({
    map: tex, transparent: true, side: THREE.BackSide, metalness: 1, roughness: 0.8, color: 0x8a8078, envMapIntensity: 0.55, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -2 })));
  {
    const text = 'Seit 1955', fs = 120, hs = fs * 0.62, gap = fs * 0.32;
    ctx.save();
    ctx.translate(cnv.width * ENGR_U, cnv.height / 2); ctx.scale(-1, 1);
    ctx.font = `500 ${fs}px "Manrope", "Helvetica Neue", Arial, sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const tw = ctx.measureText(text).width;
    ctx.translate(-(tw + gap + hs) / 2, 0);
    const heart = (x, y) => { const w = hs, hh = hs * 0.92, t = y - hh * 0.42;
      ctx.beginPath(); ctx.moveTo(x + w / 2, t + hh * 0.28); ctx.bezierCurveTo(x + w / 2, t, x, t, x, t + hh * 0.3);
      ctx.bezierCurveTo(x, t + hh * 0.6, x + w / 2, t + hh * 0.8, x + w / 2, t + hh); ctx.bezierCurveTo(x + w / 2, t + hh * 0.8, x + w, t + hh * 0.6, x + w, t + hh * 0.3);
      ctx.bezierCurveTo(x + w, t, x + w / 2, t, x + w / 2, t + hh * 0.28); ctx.fill(); };
    const paint = (dx, dy) => { ctx.fillText(text, dx, dy); heart(tw + gap + dx, dy); };
    ctx.fillStyle = 'rgba(255,244,214,.35)'; paint(2, 3);   // Lichtkante
    ctx.fillStyle = 'rgba(110,78,34,.78)'; paint(0, 0);     // Graviergrund
    ctx.restore(); tex.needsUpdate = true;
  }

  /* ---------- Steine: Brillant in der Aufsicht wie im Schmuckfoto (brilliantGeo aus ringReise.js) ---------- */
  function brilliantGeo(full) {
    const pos = [], nor = [], col = [], H = 0.11, rT = 0.3, rS = 0.4;
    const pt = (r, k, n, y) => { const a = k / n * TAU; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
    let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const facet = (a, b, c, tilt, twist) => {
      const cx = (a[0] + b[0] + c[0]) / 3, cz = (a[2] + b[2] + c[2]) / 3, th = Math.atan2(cz, cx) + twist, t = tilt * Math.PI / 180;
      const n = [Math.cos(th) * Math.sin(t), Math.cos(t), Math.sin(th) * Math.sin(t)];
      const ux = b[0] - a[0], uz = b[2] - a[2], vx = c[0] - a[0], vz = c[2] - a[2];
      if (uz * vx - ux * vz < 0) { const q = b; b = c; c = q; }
      pos.push(...a, ...b, ...c);
      const r = rnd(), tint = r < 0.1 ? [0.8, 0.9, 1] : r < 0.18 ? [1, 0.93, 0.8] : r < 0.23 ? [1, 0.86, 0.94] : [1, 1, 1];
      for (let k = 0; k < 3; k++) { nor.push(...n); col.push(...tint); }
    };
    const C = [0, H, 0];
    for (let k = 0; k < 16; k++) {
      const m0 = pt(0.14, k, 16, H), m1 = pt(0.14, k + 1, 16, H), o0 = pt(rT, k, 16, H), o1 = pt(rT, k + 1, 16, H), arrow = (k >> 1) % 2 === 0;
      facet(C, m0, m1, arrow ? 34 : 9, arrow ? Math.PI : 0.6);
      facet(m0, o0, o1, arrow ? 40 : 16, arrow ? Math.PI + 0.5 : -0.7); facet(m0, o1, m1, arrow ? 27 : 6, arrow ? Math.PI - 0.5 : 0.9);
    }
    for (let k = 0; k < 16; k++) { const o0 = pt(rT, k, 16, H), o1 = pt(rT, k + 1, 16, H), s = pt(rS, k + 0.5, 16, H * 0.62); facet(o0, s, o1, k % 2 ? 22 : 31, k % 2 ? 0.4 : -0.4); }
    for (let k = 0; k < 16; k++) {
      const o1 = pt(rT, k + 1, 16, H), s0 = pt(rS, k + 0.5, 16, H * 0.62), s1 = pt(rS, k + 1.5, 16, H * 0.62), g0 = pt(0.5, k + 0.5, 16, 0), g1 = pt(0.5, k + 1, 16, 0), g2 = pt(0.5, k + 1.5, 16, 0);
      facet(o1, s0, s1, 38, 0); facet(s0, g0, g1, k % 2 ? 46 : 52, -0.5); facet(s0, g1, s1, 43, 0.15); facet(s1, g1, g2, k % 2 ? 52 : 46, 0.5);
    }
    if (full) for (let k = 0; k < 16; k++) {
      const g0 = pt(0.5, k, 16, 0), g1 = pt(0.5, k + 1, 16, 0), mid = pt(0.27, k + 0.5, 16, -0.2), cu = [0, -0.43, 0];
      [[g1, g0, mid, k % 2 ? 0.35 : -0.35], [mid, g0, cu, -0.5], [g1, mid, cu, 0.5]].forEach(([a, b, c, tw]) => {
        const th = Math.atan2(a[2] + b[2] + c[2], a[0] + b[0] + c[0]) + tw, t = 0.86;
        pos.push(...a, ...b, ...c);
        const r = rnd(), tint = r < 0.12 ? [0.8, 0.9, 1] : r < 0.2 ? [1, 0.93, 0.8] : [1, 1, 1];
        for (let i = 0; i < 3; i++) { nor.push(Math.cos(th) * t, -0.5 + tw, Math.sin(th) * t); col.push(...tint); }
      });
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return g;
  }
  const stoneGeo = brilliantGeo(false), stoneFull = brilliantGeo(true);
  const beadGeo = new THREE.SphereGeometry(0.11, 12, 8), seatGeo = new THREE.CircleGeometry(0.5, 24).rotateX(-Math.PI / 2);
  const stoneMat = () => new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0, vertexColors: true, envMapIntensity: 1.9 });
  const AX = new THREE.Vector3(0, 1, 0), up = AX;
  const at = phi => {                                      // Platz auf dem Umfang: x = Umfang, y = radial nach außen, z = quer zur Schiene
    const d = new THREE.Vector3(Math.cos(phi), 0, Math.sin(phi));
    return { d, q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(d, AX), d, AX)) };
  };
  const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
  const put = (b, rad, sc, lx, ly, lz) => _m.compose(_v.copy(b.d).multiplyScalar(rad), b.q, _s.setScalar(sc)).multiply(_m2.makeTranslation(lx, ly, lz));

  /* Ehering mit Steinen (Partnerring): schmaler, Brillanten rundum im Kanal, von Körnern gehalten – auf die Größe des Eherings gebracht */
  {
    const R2 = 0.9, W2 = 0.34, T2 = 0.15, CH_W = 0.2, CH_D = 0.03, OUT2 = R2 + T2, NS2 = 36, S2 = 0.168, RAD2 = OUT2 - CH_D - 0.012;
    const g = neu('steine'); g.scale.setScalar(1.08);
    g.add(new THREE.Mesh(lathe(R2, W2, T2, CH_W, CH_D), gold));
    const st = new THREE.InstancedMesh(stoneGeo, stoneMat(), NS2), seat = new THREE.InstancedMesh(seatGeo, seatMat, NS2), bead = new THREE.InstancedMesh(beadGeo, gold, NS2 * 2);
    for (let k = 0; k < NS2; k++) {
      const b = at(k / NS2 * TAU);
      st.setMatrixAt(k, put(b, RAD2, S2, 0, 0, 0)); seat.setMatrixAt(k, put(b, RAD2, S2, 0, -0.02, 0));
      bead.setMatrixAt(k * 2, put(b, RAD2, S2, 0.52, 0.05, 0.36)); bead.setMatrixAt(k * 2 + 1, put(b, RAD2, S2, 0.52, 0.05, -0.36));
    }
    g.add(st, seat, bead);
  }

  /* Krappenfassung mit n Krappen (mkHead aus ringReise.js) */
  const TH_B = 0.6;
  function mkHead(n, SB, HG, rad, parent) {
    const head = new THREE.Group(), sr = SB * 0.5, b = at(-TH_B);
    head.quaternion.copy(b.q); head.position.copy(b.d).multiplyScalar(rad);
    for (let i = 0; i < n; i++) {
      const a = (n === 4 ? Math.PI / 4 : 0) + i * TAU / n, c = Math.cos(a), sn = Math.sin(a);
      const p0 = new THREE.Vector3(c * 0.08, -0.02, sn * 0.08), p1 = new THREE.Vector3(c * sr * 1.05, HG + 0.03, sn * sr * 1.05), dir = p1.clone().sub(p0);
      const pw = n > 4 ? 0.8 : 1;
      const pr = new THREE.Mesh(new THREE.CylinderGeometry(0.026 * pw, 0.032 * pw, dir.length(), 8), gold);
      pr.position.copy(p0).add(p1).multiplyScalar(0.5); pr.quaternion.setFromUnitVectors(up, dir.clone().normalize());
      const claw = new THREE.Mesh(new THREE.SphereGeometry(0.044 * pw, 12, 8), gold); claw.position.set(c * sr * 0.944, HG + 0.05, sn * sr * 0.944);
      head.add(pr, claw);
    }
    const basket = new THREE.Mesh(new THREE.TorusGeometry(sr * 0.66, 0.02, 8, 32), gold); basket.rotation.x = Math.PI / 2; basket.position.y = HG * 0.52;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.1, 16), gold);
    const st = new THREE.Mesh(stoneFull, stoneMat()); st.scale.setScalar(SB); st.position.y = HG;
    head.add(basket, collar, st); parent.add(head);
  }

  /* Verlobungsring: Messerschliff-Schiene, zum Kopf hin breiter, Brillant in sechs Krappen */
  {
    const RK = 0.98, WK = 0.2, TK = 0.12, g = neu('verlobung'), knife = new THREE.Group(); knife.scale.setScalar(0.955); g.add(knife);
    const prof = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, y = -WK / 2 + WK * t, u = Math.abs(2 * t - 1), ridge = Math.max(0, 1 - Math.sqrt(u * u + 0.002)) / 0.955;
      prof.push(new THREE.Vector2(RK + 0.02 + (TK - 0.02) * ridge, y));
    }
    for (let i = N; i >= 0; i--) { const t = i / N; prof.push(new THREE.Vector2(RK - 0.02 * Math.pow(Math.sin(Math.PI * t), 0.6), -WK / 2 + WK * t)); }
    prof.push(prof[0].clone());
    const lg = new THREE.LatheGeometry(prof, SEG), pa = lg.attributes.position;
    for (let i = 0; i < pa.count; i++) {                    // Schultern: Richtung Kopf höher und breiter
      const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x);
      let d = a + TH_B; d = Math.atan2(Math.sin(d), Math.cos(d));
      const k = Math.exp(-Math.pow(d / 0.6, 2)), r2 = RK + (r - RK) * (1 + 0.85 * k);
      pa.setXYZ(i, x / r * r2, y * (1 + 0.45 * k), z / r * r2);
    }
    lg.computeVertexNormals(); knife.add(new THREE.Mesh(lg, gold));
    mkHead(6, 0.38, 0.3, RK + TK * 1.85 - 0.03, knife);
  }

  /* Kordelring: zwei gekordelte Golddrähte, Brillant in vier Krappen */
  {
    const NT = 9, RB = 1.06, AB = 0.058, WR = 0.052, g = neu('kordel');
    class Twist extends THREE.Curve {
      constructor(ph) { super(); this.ph = ph; }
      getPoint(t, o = new THREE.Vector3()) { const a = t * TAU, w = a * NT + this.ph, r = RB + AB * Math.cos(w); return o.set(Math.cos(a) * r, AB * Math.sin(w), Math.sin(a) * r); }
    }
    [0, Math.PI].forEach(ph => g.add(new THREE.Mesh(new THREE.TubeGeometry(new Twist(ph), innerWidth < 720 ? 320 : 520, WR, 12, true), gold)));
    mkHead(4, 0.5, 0.29, RB + AB + WR - 0.03, g);
  }

  /* Memoire: Zargen mit Farbsteinen in wechselnden Größen, dazwischen polierte Goldteile */
  {
    const g = neu('memoire'); g.add(new THREE.Mesh(lathe(0.99, 0.12, 0.085), gold));
    const GEMS = ['#5fae7a', '#e06aa8', '#d99078', '#7d84d6', '#e2589c', '#3b5fb5', '#c4202f', '#b5bf3c', '#3fa9c9'].map(c => new THREE.Color(c));
    // Abfolge nach dem 3D-Modell „Konfetti-Ring Unikat“ (GLB, Dez. 2026, nicht im Projekt): 1–3 Goldteile zwischen den Steinen, manchmal zwei Steine nebeneinander, Zickzack (etwas flacher als im Modell, weil die Schiene schmaler ist).
    // [Radius, Farbstein (Index in GEMS) oder -1 = Goldteil, Versatz quer zur Schiene] – Steine und Schiene wie bisher, Goldgrößen im Verhältnis wie im Modell
    const SEQ = [[.10, 0, 0], [.067, -1, -.038], [.084, -1, .038], [.104, -1, -.03], [.125, 1, .038], [.067, -1, .045], [.084, -1, -.015], [.105, 2, .022], [.14, 3, -.008], [.082, -1, .03], [.10, 4, -.015],
      [.084, -1, -.038], [.063, -1, .06], [.115, 5, 0], [.081, -1, .045], [.105, 6, -.038], [.115, -1, .011], [.064, -1, -.03], [.066, -1, .045], [.12, 7, 0], [.10, 8, -.022]].map(e => [e[0] * 1.22, e[1], e[2]]);
    // Goldteil wie im Modell: Kegelstumpf (unten schmaler), Kante verrundet, Kuppe leicht gewölbt; steht auf der Schiene (Fuß bei Ringradius 1,0),
    // kleine Teile etwas niedriger als die Zargen, große so hoch wie sie
    function goldTeilGeo(r) {
      const h = (r >= 0.12 ? 0.065 : 0.04) + (RA - 1), e = Math.min(0.018, r * 0.25), rb = r - 0.02;
      const p = [new THREE.Vector2(0, 0), new THREE.Vector2(rb, 0), new THREE.Vector2(r, h - e)];
      for (let k = 1; k <= 6; k++) { const a = k / 6 * Math.PI / 2; p.push(new THREE.Vector2(r - e + Math.cos(a) * e, h - e + Math.sin(a) * e)); }
      for (let k = 1; k <= 6; k++) { const t = k / 6; p.push(new THREE.Vector2((r - e) * (1 - t), h + 0.012 * Math.sin(t * Math.PI / 2))); }
      const g = new THREE.LatheGeometry(p, 32); g.translate(0, 1 - RA, 0); g.computeVertexNormals(); return g;
    }
    const RA = 1.085, DICHT = 0.86, bezGeo = new THREE.CylinderGeometry(1, 1, 1, 28), lipGeo = new THREE.TorusGeometry(0.86, 0.14, 8, 28).rotateX(Math.PI / 2);
    let acc = -SEQ.reduce((a, e) => a + e[0], 0) * DICHT;
    SEQ.forEach(([r, gi, quer]) => {
      acc += r * DICHT; const b = at(-0.62 + acc / RA); acc += r * DICHT;
      const z = new THREE.Group(); z.quaternion.copy(b.q); z.position.copy(b.d).multiplyScalar(RA); z.position.y = quer;
      if (gi < 0) z.add(new THREE.Mesh(goldTeilGeo(r), gold));
      else {
        const bz = new THREE.Mesh(bezGeo, gold); bz.scale.set(r, 0.13, r);
        const lip = new THREE.Mesh(lipGeo, gold); lip.scale.setScalar(r); lip.position.y = 0.065;
        const seat = new THREE.Mesh(seatGeo, seatMat); seat.scale.setScalar(r * 1.5); seat.position.y = 0.066;
        const mat = stoneMat(); mat.color.copy(GEMS[gi]); mat.emissive.copy(GEMS[gi]).multiplyScalar(0.22);
        const st = new THREE.Mesh(stoneGeo, mat); st.scale.setScalar(r * 1.46); st.position.y = 0.05;
        z.add(bz, lip, seat, st);
      }
      g.add(z);
    });
  }

  /* Kettenanhänger aus „Unikate“ (Schiebeanhänger): Scheibe mit Blattgold-Struktur, Sichel mit Pavé, Kette läuft hinter der Scheibe durch.
     Steht nicht im Ring (eigene Ebene, Vorderseite zur Kamera), etwas größer, damit er die Bühne füllt. Kette: zwei Stränge nach oben aus dem Bild. */
  {
    const pivot = new THREE.Group(); pivot.visible = false; pivot.scale.setScalar(2.1); F.anhaenger = pivot;
    const pGold = new THREE.MeshStandardMaterial(GOLD), _q = new THREE.Quaternion();
    const CY = 0.13, LX = 0.22, BZ = -0.1, SL = 0.6;
  { // Runde, leicht gewölbte Scheibe mit zerknitterter Blattgold-Struktur, rechts eine polierte Sichel mit Pavé-Brillanten
    const RD = 0.46, H = 0.07, RINGS = 60, SEGS = 168;
    let sd = 4242; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const folds = [...Array(90)].map(() => { const t = rnd() * Math.PI; return { x: (rnd() - 0.5) * 1, y: (rnd() - 0.5) * 1, tx: Math.cos(t), ty: Math.sin(t), len: 0.08 + rnd() * 0.3, w: 0.015 + rnd() * 0.05, a: (rnd() < 0.5 ? -1 : 1) * (0.006 + rnd() * 0.018) }; });
    const zAt = (x, y) => { const r = Math.hypot(x, y) / RD; let z = H * Math.sqrt(Math.max(0, 1 - r * r * 0.92));
      for (const f of folds) { const dx = x - f.x, dy = y - f.y, al = Math.abs(dx * f.tx + dy * f.ty), dd = Math.abs(dx * -f.ty + dy * f.tx); if (al < f.len && dd < f.w) z += f.a * (1 - dd / f.w) * (1 - al / f.len); }   // scharfe Falten wie zerknittertes Blattgold
      return z * Math.min(1, (1 - r) * 12 + 0.15); };
    const pos = [], idx = [];
    pos.push(0, 0, zAt(0, 0));
    for (let r = 1; r <= RINGS; r++) for (let k = 0; k < SEGS; k++) { const a = k / SEGS * TAU, rr = RD * r / RINGS, x = Math.cos(a) * rr, y = Math.sin(a) * rr; pos.push(x, y, zAt(x, y)); }
    const id = (r, k) => 1 + (r - 1) * SEGS + (k % SEGS);
    for (let k = 0; k < SEGS; k++) idx.push(0, id(1, k), id(1, k + 1));
    for (let r = 1; r < RINGS; r++) for (let k = 0; k < SEGS; k++) idx.push(id(r, k), id(r + 1, k), id(r + 1, k + 1), id(r, k), id(r + 1, k + 1), id(r, k + 1));
    let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g = g.toNonIndexed(); g.computeVertexNormals();
    const pTex = new THREE.MeshStandardMaterial({ ...GOLD, roughness: 0.16 }); 
    const disc = new THREE.Mesh(g, pTex), DY = -0.06; disc.position.y = DY;
    const back = new THREE.Mesh(new THREE.CylinderGeometry(RD, RD, 0.05, 96), pGold); back.rotation.x = Math.PI / 2; back.position.set(0, DY, -0.025);
    // Sichel: zwischen Außenkreis und einem nach links versetzten Kreis, poliert und leicht erhaben
    const sh = new THREE.Shape(); sh.absarc(0, 0, RD + 0.008, -1.25, 1.25, false);
    const OFF = 0.16, r2 = RD - 0.02, a2 = Math.acos(((RD + 0.008) * Math.cos(1.25) + OFF) / r2); sh.absarc(-OFF, 0, r2, a2, -a2, true);
    const cres = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.008, bevelSegments: 3, curveSegments: 64 }), pGold);
    cres.position.set(0, DY, 0.005);
    const NS = 7, sts = new THREE.InstancedMesh(stoneGeo, stoneMat(), NS), seats = new THREE.InstancedMesh(new THREE.CircleGeometry(0.5, 20), new THREE.MeshStandardMaterial({ color: 0x1a140e, metalness: 0.6, roughness: 0.5 }), NS);
    const prongs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.012, 8, 6), pGold, NS * 2), qs = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);
    for (let i = 0; i < NS; i++) {
      const a = -0.85 + 1.7 * i / (NS - 1), rm = (RD + 0.008 + r2 - OFF * Math.cos(a)) / 2, sz = 0.105 - Math.abs(a) * 0.03;   // Steine werden zu den Spitzen kleiner
      const x = Math.cos(a) * rm + 0.012, y = Math.sin(a) * rm + DY, z = 0.072;
      sts.setMatrixAt(i, _m.compose(_v.set(x, y, z), qs, _s.setScalar(sz)));
      seats.setMatrixAt(i, _m.compose(_v.set(x, y, z - 0.004), _q.identity(), _s.setScalar(sz * 1.02)));
      prongs.setMatrixAt(i * 2, _m.compose(_v.set(x + Math.cos(a + 1.57) * sz * 0.55, y + Math.sin(a + 1.57) * sz * 0.55, z + 0.006), _q.identity(), _s.setScalar(1)));
      prongs.setMatrixAt(i * 2 + 1, _m.compose(_v.set(x - Math.cos(a + 1.57) * sz * 0.55, y - Math.sin(a + 1.57) * sz * 0.55, z + 0.006), _q.identity(), _s.setScalar(1)));
    }
    [sts, seats, prongs].forEach(m => m.frustumCulled = false);
    // Ösen hinten, durch die die Kette läuft
    const loop = (x) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 8, 20), pGold); m.rotation.y = Math.PI / 2; m.position.set(x, CY, BZ); return m; };
    pivot.add(back, disc, cres, sts, seats, prongs, loop(-LX), loop(LX));
  }
    // Kette: von den Ösen schräg nach oben (V), Glieder abwechselnd um 90° gedreht
    const link = new THREE.TorusGeometry(0.026, 0.0075, 6, 14); link.scale(1.5, 1, 1);
    const kurven = [-1, 1].map(sd => new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, CY, BZ), new THREE.Vector3(sd * LX, CY, BZ), new THREE.Vector3(sd * (LX + SL * 0.22), CY + 0.22, BZ - 0.02),
      new THREE.Vector3(sd * (LX + SL * 0.22 + SL * 0.6), CY + 0.82, -0.14), new THREE.Vector3(sd * (LX + SL * 0.22 + SL * 1.4), CY + 1.62, -0.2)]));
    const anz = kurven.map(c => Math.floor(c.getLength() / 0.066)), kette = new THREE.InstancedMesh(link, pGold, anz[0] + anz[1]), X = new THREE.Vector3(1, 0, 0), q2 = new THREE.Quaternion();
    let n = 0;
    kurven.forEach((c, ci) => { for (let i = 0; i < anz[ci]; i++) {
      const u = (i + 0.5) / anz[ci], pt = c.getPointAt(u), tg = c.getTangentAt(u);
      _q.setFromUnitVectors(X, tg); q2.setFromAxisAngle(tg, i % 2 ? Math.PI / 2 : 0); _q.premultiply(q2);
      kette.setMatrixAt(n++, _m.compose(pt, _q, _s.setScalar(1)));
    } });
    kette.frustumCulled = false; pivot.add(kette);
  }

  // Lage je Form: Fassung bzw. Steine oben (wie im Wissen-Kopf der Ring-Reise), Ring etwas tiefer, damit die Fassung nicht anstößt
  const LAGE = { ehering: [0, 0], steine: [0, 0], verlobung: [Math.PI / 2 - TH_B, -0.28], kordel: [Math.PI / 2 - TH_B, -0.28], memoire: [Math.PI / 2 - TH_B - 0.02, -0.12], anhaenger: [0, -0.35] };
  let aktiv = 'ehering';
  function form(id) {
    if (!F[id]) id = 'ehering';
    aktiv = id;
    for (const k in F) F[k].visible = k === id;
    spinG.rotation.z = LAGE[id][0]; spinG.position.y = LAGE[id][1]; F.anhaenger.position.y = LAGE.anhaenger[1];
  }

  const pose = new THREE.Group(); pose.add(spinG, F.anhaenger); scene.add(pose);

  function groesse() {
    const w = host.clientWidth || 1, h = host.clientHeight || 1;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  }
  // yaw: Drehung um die Hochachse (Bogenmaß), kipp: leichtes Neigen nach vorn
  function zeichnen(yaw, kipp = 0.06) {
    pose.rotation.set(kipp, yaw, 0);
    renderer.render(scene, cam);
  }
  groesse();
  // Shader aller Formen vorab kompilieren – der erste Übergang ruckelt sonst
  for (const k in F) F[k].visible = true;
  renderer.compile(scene, cam);
  form(opts.form || aktiv);
  zeichnen(0);

  function aufraeumen() {
    stopped = true;
    scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; (Array.isArray(m) ? m : m ? [m] : []).forEach(x => { if (x.map) x.map.dispose(); x.dispose(); }); });
    renderer.dispose();
    renderer.domElement.remove();
  }
  return { zeichnen, groesse, form, fertig, aufraeumen };
}
