import * as THREE from 'three';
import { gsap } from 'gsap';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';

// Ring-Reise – läuft mit eigenem Scroll-Container (#rr-scroller) oder mit dem Fenster.
/**
 * Ring-Reise – 3D-Choreografie der Startseite (Three.js + GSAP).
 * startRingReise(root) sucht alle Bühnen-Elemente innerhalb von `root` (siehe components/RingReise.client.vue, pages/index.vue)
 * und gibt { destroy, lieblingsring } zurück (Aufräumen: Renderer, Listener, Animation).
 * Optionen: hdri – Pfad zur Studio-Lichtumgebung (EXR) · lieblingsring – Form des Rings im zweiten Auftritt (composables/useLieblingsring.ts).
 * Rückgabe: { destroy(), lieblingsring(id) } – lieblingsring() gießt den Ring im zweiten Auftritt in die neue Form um.
 */
export function startRingReise(root, opts = {}) {
  const offs = [];
  const on = (t, e, f, o) => { t.addEventListener(e, f, o); offs.push(() => t.removeEventListener(e, f, o)); };
  let stopped = false, rafId = 0;
  const host = root.querySelector('#rr-canvas');
  if (!host) return;
  const scEl = root.querySelector('#rr-scroller');
  const hsEl = root.querySelector('#sortiment');
  const track = hsEl.querySelector('.hs__track'), dots = [...hsEl.querySelectorAll('.hs__dots li')];
  const calmPins = [...root.querySelectorAll('.rr-pin.calm')];
  const hint = root.querySelector('.rr__hint');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
  catch (e) { document.documentElement.classList.add('no-webgl'); return () => {}; }
  const small = () => (scEl ? scEl.clientWidth : innerWidth) < 720;
  renderer.setPixelRatio(Math.min(devicePixelRatio, small() ? 1.5 : 2));   // mobil: weniger Pixel, weniger Akku
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  host.appendChild(renderer.domElement);

  const ENV_ROT = 0;
  /* ---------- Studio-Licht (Fallback): Softboxen in einem neutralen Raum (nur für Spiegelungen) ---------- */
  function studio() {
    const env = new THREE.Scene();
    const room = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: 0x857d77, side: THREE.BackSide }));
    env.add(room);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(20, 48), new THREE.MeshBasicMaterial({ color: 0xd8d2cb }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -6; env.add(floor);
    const box = (w, h, x, y, z, k) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k * 0.97), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
    };
    box(14, 5, 0, 9, 2, 3.2);     // große Softbox oben
    box(3, 12, -9, 2, 3, 2.6);    // Streifen links
    box(3, 12, 9, 1, -2, 2.0);    // Streifen rechts
    box(10, 2.5, 0, -2, 10, 1.6); // Aufheller vorne unten
    box(4, 8, 4, 3, -9, 1.2);     // Kante hinten
    const pm = new THREE.PMREMGenerator(renderer);
    const t = pm.fromScene(env, 0.035).texture; pm.dispose();
    return t;
  }
  // Echtes Fotostudio-Licht (HDR, CC0 via Poly Haven / pmndrs) – größter Hebel für glaubwürdiges Gold
  // Lichtzelt aus echtem Studio-HDR (CC0, Poly Haven) – wird asynchron geladen, bis dahin gilt studio()
  function hdrEnv(d) {
    const tex = new THREE.DataTexture(d.data, d.width, d.height, d.format, d.type);
    tex.mapping = THREE.EquirectangularReflectionMapping; tex.colorSpace = THREE.LinearSRGBColorSpace;
    tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false; tex.flipY = false; tex.needsUpdate = true;
    // Lichtzelt wie in der Schmuckfotografie: das HDR liefert echte Lichtdetails, Zelt + Softboxen die helle, weiche Fläche,
    // schmale dunkle Karten die Kontur – so entsteht helles Gold mit satten Bändern statt braunem Metall.
    const env = new THREE.Scene(); env.background = tex; env.backgroundIntensity = 1.3;
    const basic = (o) => { const m = new THREE.MeshBasicMaterial(o); m.toneMapped = false; return m; };
    env.add(new THREE.Mesh(new THREE.SphereGeometry(18, 48, 24), basic({ color: new THREE.Color(1.45, 1.43, 1.4), side: THREE.BackSide, transparent: true, opacity: 0.5 })));
    const sc = document.createElement('canvas'); sc.width = sc.height = 128; { const g = sc.getContext('2d'), gr = g.createRadialGradient(64, 64, 20, 64, 64, 64); gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
    const soft = new THREE.CanvasTexture(sc);
    const box = (w, h, x, y, z, k, dark) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic({ color: dark ? new THREE.Color(0.015, 0.012, 0.01) : new THREE.Color(k, k, k * 0.96), map: dark ? null : soft, transparent: true, opacity: dark ? 0.92 : 1, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
    box(22, 12, 0, 12, 3, 4.2);       // große Softbox oben
    box(8, 18, -12, 3, 5, 3.4);       // Streifenlicht links
    box(8, 18, 12, 2, 2, 2.8);        // Streifenlicht rechts
    box(16, 6, 0, -3, 12, 2.2);       // Aufheller vorne
    box(2.6, 18, -5, 1, 9, 0, true);  // schwarze Karten für Kontur
    box(2.6, 18, 8, 1, 6, 0, true);
    box(2, 18, 2, 2, -10, 0, true);
    box(14, 2.2, 0, 5.5, 10, 0, true);
    const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(env, 0.012).texture; pm.dispose();
    return t;
  }
  const scene = new THREE.Scene();
  scene.environment = studio();
  fetch(opts.hdri || '/hdri/studio.exr').then(r => r.arrayBuffer()).then(buf => {
    if (stopped) return; const d = new EXRLoader().parse(buf); scene.environment = hdrEnv(d); dirty = true;
  }).catch(() => {});
  scene.environmentRotation.set(0, ENV_ROT, 0);

  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 60);
  cam.position.set(0, 0.55, 9); cam.lookAt(0, -0.05, 0);

  /* ---------- Ringformen: Ehering (A) + Partnerring (A2) → Verlobungsring gekordelt (B) → Memoire mit Farbsteinen (C) ---------- */
  const R = 1, W = 0.44, T = 0.17, N = 96, OUT = R + T, TAU = Math.PI * 2;
  const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function profile(R0, W0, T0, chW, chD) {
    const prof = [];
    for (let i = 0; i <= N; i++) {                         // Außenseite (bombiert), Kanten weich verrundet
      const t = i / N, y = -W0 / 2 + W0 * t;
      let r = R0 + 0.035 + (T0 - 0.035) * Math.pow(Math.sin(Math.PI * t), 0.55);
      if (chW) r = r + (Math.min(r, R0 + T0 - chD) - r) * sstep(chW / 2 + 0.012, chW / 2 - 0.004, Math.abs(y));   // Kanal für Steinbesatz
      prof.push(new THREE.Vector2(r, y));
    }
    for (let i = N; i >= 0; i--) {                         // Innenseite leicht gewölbt = Comfort Fit
      const t = i / N, y = -W0 / 2 + W0 * t;
      prof.push(new THREE.Vector2(R0 - 0.025 * Math.pow(Math.sin(Math.PI * t), 0.6), y));
    }
    prof.push(prof[0].clone());
    return prof;
  }
  const SEG = small() ? 160 : 256;
  const lathe = (...a) => { const g = new THREE.LatheGeometry(profile(...a), SEG); g.computeVertexNormals(); return g; };
  // 585 Gelbgold, hochglanzpoliert: reines Metall, sehr glatt, keine Lackschicht
  const GOLD = { color: new THREE.Color('#e2c592'), metalness: 1, roughness: 0.07, envMapIntensity: 1.0 };
  // Jede Form hat eigene Materialien mit „Guss“-Kante: sichtbar ist nur der Umfang zwischen uHide und uReveal.
  // So wird eine Form beim Rollen entlang des Umfangs zur nächsten umgegossen.
  const metalMats = [];               // alle Metallteile der Ringe → Materialwahl
  function mkForm(inv) {
    const U = { uInv: { value: inv }, uHide: { value: -1 }, uReveal: { value: 2 }, uGlow: { value: 0 } };
    const patch = m => {
      m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, U);
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj;\nuniform mat4 uInv;')
          .replace('#include <project_vertex>', '#include <project_vertex>\nvec4 rrW = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nrrW = instanceMatrix * rrW;\n#endif\nvObj = (uInv * modelMatrix * rrW).xyz;');
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vObj;\nuniform float uReveal;\nuniform float uHide;\nuniform float uGlow;')
          .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nfloat castA = fract((atan(vObj.z, vObj.x) - 1.5707963) / 6.2831853);\nif (castA > uReveal || castA < uHide) discard;')
          // glühende Gusskante, die hinter sich abkühlt
          .replace('#include <color_fragment>', '#include <color_fragment>\nfloat hot = max(smoothstep(uReveal - 0.16, uReveal, castA), 1.0 - smoothstep(uHide, uHide + 0.16, castA));\ndiffuseColor.rgb *= 1.0 - 0.85 * uGlow * hot;\ntotalEmissiveRadiance += uGlow * (vec3(1.5, 0.36, 0.03) * hot * hot + vec3(0.9, 0.5, 0.1) * pow(hot, 10.0));');
      };
      return m;
    };
    const gold = patch(new THREE.MeshStandardMaterial(GOLD)), band = patch(new THREE.MeshStandardMaterial({ ...GOLD, side: THREE.DoubleSide })); metalMats.push(gold, band);
    return { U, patch, g: new THREE.Group(), gold, band,
      seat: patch(new THREE.MeshStandardMaterial({ color: 0x1a140e, metalness: 0.6, roughness: 0.5 })) };
  }

  const pose = new THREE.Group();     // Lage im Raum (Gieren, Kippen)
  const spinG = new THREE.Group();    // Drehung um die eigene Ringachse
  const ringG = new THREE.Group();    // Ringachse liegt auf Z (steht aufrecht)
  ringG.rotation.x = Math.PI / 2;
  const invA = new THREE.Matrix4(), inv2 = new THREE.Matrix4();
  const FA = mkForm(invA), F2 = mkForm(inv2), FB = mkForm(invA), FC = mkForm(invA), FK = mkForm(inv2);
  ringG.add(FA.g, FB.g, FC.g);
  const band = new THREE.Mesh(lathe(R, W, T), FA.band); FA.g.add(band);
  const uG = new THREE.Group(), uB = new THREE.Group();   // Drehen per Ziehen: das ganze Ensemble dreht sich um seine Mitte wie auf einem Drehteller (Ringe kreuzen sich nie)
  spinG.add(ringG); uG.add(spinG, uB); pose.add(uG); scene.add(pose);
  // Partnerring: schmaler, etwas kleiner, Brillanten im Kanal – steht neben dem Ehering
  const R2 = 0.9, W2 = 0.34, T2 = 0.15, CH_W = 0.2, CH_D = 0.03, OUT2 = R2 + T2, SEP0 = 0.5, SEP1 = 1.28;
  const spin2G = new THREE.Group(), ring2G = new THREE.Group(); ring2G.rotation.x = Math.PI / 2;
  ring2G.add(F2.g, FK.g); spin2G.add(ring2G); uB.position.set(0, -(OUT - OUT2), -SEP0); uB.add(spin2G);
  F2.g.add(new THREE.Mesh(lathe(R2, W2, T2, CH_W, CH_D), F2.band));

  /* ---------- Entstehung: Blattgold-Flocken und Goldstaub schweben, fliegen zusammen und gießen den Ring ---------- */
  const NP = small() ? 81 : 330, ND = small() ? 140 : 520, NV = 3, FS = small() ? 1 : 0.5;   // Desktop: mehr, dafür kleinere Flocken
  function flakeGeo(seed) {                                  // hauchdünnes, zerknittertes Blattgold: ausgefranster Umriss, viele kleine Knicke
    let sd = seed; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const n = 14, RINGS = 3, pos = [0, 0, (rnd() - 0.5) * 0.2], idx = [], edge = [...Array(n)].map(() => 0.55 + rnd() * 0.6);
    for (let r = 1; r <= RINGS; r++) for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + (rnd() - 0.5) * 0.25, rad = (r / RINGS) * edge[k] * (r === RINGS ? 0.8 + rnd() * 0.45 : 1);
      pos.push(Math.cos(a) * rad, Math.sin(a) * rad * 0.8, (rnd() - 0.5) * 0.22 * r + (k % 2 ? 0.045 : -0.045) * r);
    }
    const at = (r, k) => 1 + (r - 1) * n + (k % n);
    for (let k = 0; k < n; k++) idx.push(0, at(1, k), at(1, k + 1));
    for (let r = 1; r < RINGS; r++) for (let k = 0; k < n; k++) { const a = at(r, k), b = at(r, k + 1), c = at(r + 1, k), d = at(r + 1, k + 1); idx.push(a, c, d, a, d, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const f = g.toNonIndexed(); f.computeVertexNormals(); return f;   // flache Facetten = scharfe Knicke, die einzeln aufblitzen
  }
  const flakeMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#efc56a'), metalness: 1, roughness: 0.2, side: THREE.DoubleSide, envMapIntensity: 1.25 });
  const flakes = [...Array(NV)].map((_, v) => { const m = new THREE.InstancedMesh(flakeGeo(11 + v * 97), flakeMat, NP / NV); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; scene.add(m); return m; });
  const mkP = (dust) => {
    const phi = Math.random() * TAU, wy = (Math.random() - 0.5) * W * 0.9;
    const rad = R + T * (0.5 + 0.5 * Math.cos(Math.PI * wy / W));
    let x = Math.random() - 0.5, y = Math.random() - 0.5;
    if (Math.abs(x) < 0.3 && Math.abs(y) < 0.22 && Math.random() < 0.75) x = Math.sign(x || 1) * (0.3 + Math.random() * 0.2);   // Textfläche frei halten
    const a = ((phi - Math.PI / 2) / TAU % 1 + 1) % 1;            // Position auf dem Umfang = Zeitpunkt im Guss
    return { start: new THREE.Vector3(x, y, (Math.random() - 0.5) * (dust ? 4 : 2.5)), local: new THREE.Vector3(Math.cos(phi) * rad, wy, Math.sin(phi) * rad),
      del: Math.random() * 0.45, ox: Math.random(), oy: Math.random(), e: 1,   // Ausstoß aus dem Text: Verzögerung + Startpunkt im Textfeld
      arrive: 0.25 + 0.75 * a / 1.2, lead: 0.22 + Math.random() * 0.2, size: dust ? 0 : (0.05 + Math.random() * 0.11) * FS,
      ph: Math.random() * TAU, fr: 0.25 + Math.random() * 0.5, rot: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6), tw: 0.6 + Math.random() * 2.2 };
  };
  const P = [...Array(NP)].map(() => mkP(false)), D = [...Array(ND)].map(() => mkP(true));
  // Goldstaub: weiche Punkte, die im Licht aufglimmen
  const dc = document.createElement('canvas'); dc.width = dc.height = 64; { const g = dc.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
  const dustGeo = new THREE.BufferGeometry(), dPos = new Float32Array(ND * 3), dCol = new Float32Array(ND * 4);
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3).setUsage(THREE.DynamicDrawUsage)); dustGeo.setAttribute('color', new THREE.BufferAttribute(dCol, 4).setUsage(THREE.DynamicDrawUsage));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ size: 0.075, map: new THREE.CanvasTexture(dc), vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true }));
  dust.frustumCulled = false; scene.add(dust);
  const _v2 = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler(), _st = new THREE.Vector3();
  let formLast = '';
  const PTR = { x: 0, y: 0, on: false };   // Maus/Finger in Weltkoordinaten: das Blattgold weicht aus
  let emit = 1; const EB = { x0: -1, x1: 1, y0: -0.3, y1: 0.4 }, _o = new THREE.Vector3();   // emit: Blattgold wird vom fertigen Text in die Section geschossen
  function fly(p, f, time, wW, wH) {                         // Position eines Teilchens: schwebend → auf die Ringoberfläche
    const t = ease(clamp((f - (p.arrive - p.lead)) / p.lead));
    _v.copy(p.local).applyMatrix4(ringG.matrixWorld);
    const dx = reduce ? 0 : Math.sin(time * p.fr + p.ph) * 0.12 + (kick + pull) * p.start.x * 0.9, dy = reduce ? 0 : Math.cos(time * p.fr * 0.8 + p.ph) * 0.18 + (kick + pull) * (p.start.y * 0.9 - 0.08);   // kick: Schlag schiebt das Blattgold weg
    _st.set(p.start.x * wW * 1.05 + dx, p.start.y * wH * 1.05 + cam.position.y * 0.3 + dy, p.start.z);
    if (emit < 1) { const e = clamp((emit - p.del) / (1 - p.del)), k = 1 - Math.pow(1 - e, 4); p.e = e;   // schießt aus dem Text heraus, bremst ab und schwebt
      _o.set(EB.x0 + (EB.x1 - EB.x0) * p.ox, EB.y0 + (EB.y1 - EB.y0) * p.oy, 0); _st.lerpVectors(_o, _st, k); } else p.e = 1;
    { let tx = 0, ty = 0;                                    // weicht dem Zeiger aus, mit leichtem Wirbel, und treibt danach sanft zurück
      if (PTR.on && !reduce) { const ddx = _st.x - PTR.x, ddy = _st.y - PTR.y, d = Math.hypot(ddx, ddy) + 1e-4, RR = 1.0;
        if (d < RR) { const k2 = Math.pow(1 - d / RR, 2) * 0.75; tx = (ddx / d) * k2 - (ddy / d) * k2 * 0.35; ty = (ddy / d) * k2 + (ddx / d) * k2 * 0.35; } }
      p.qx = (p.qx || 0) + (tx - (p.qx || 0)) * (tx || ty ? 0.18 : 0.04); p.qy = (p.qy || 0) + (ty - (p.qy || 0)) * (tx || ty ? 0.18 : 0.04);
      _st.x += p.qx; _st.y += p.qy; }
    _v.lerpVectors(_st, _v, t);
    return t;
  }
  function setForm(f, amb, time) {
    // amb: Flocken schweben als Hintergrund des Typo-Satzes (0–1) · f: 0 = verstreut · 1 = Ring fertig gegossen
    const key = f.toFixed(4) + amb.toFixed(3);
    if (key === formLast && (f >= 1 || amb <= 0 || reduce)) return; formLast = key;
    ringG.updateMatrixWorld(true);
    const wH = 2 * cam.position.z * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), wW = wH * cam.aspect;
    const live = amb > 0.001 && f < 0.999;
    for (let i = 0; i < NP; i++) {
      const p = P[i], t = fly(p, f, time, wW, wH);
      const sc = p.size * amb * (1 - Math.pow(t, 5)) * (p.e > 0 ? 0.3 + 0.7 * p.e : 0);          // schmilzt beim Auftreffen in den Ring
      const tum = reduce ? 0 : time * p.fr * 0.9;              // langsames Taumeln → Flocken blitzen im Licht auf
      _e.set(p.rot.x + tum, p.rot.y + tum * 0.7 + (1 - t) * 2, p.rot.z);
      _q.setFromEuler(_e); _s.setScalar(Math.max(sc, 1e-5));
      flakes[i % NV].setMatrixAt((i / NV) | 0, _m.compose(_v, _q, _s));
    }
    flakes.forEach(m => { m.instanceMatrix.needsUpdate = true; m.visible = live; });
    for (let i = 0; i < ND; i++) {
      const p = D[i], t = fly(p, f, time, wW, wH);
      dPos[i * 3] = _v.x; dPos[i * 3 + 1] = _v.y; dPos[i * 3 + 2] = _v.z;
      const tw = reduce ? 0.7 : 0.45 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(time * p.tw + p.ph), 3);   // Glimmen
      dCol[i * 4] = 0.80; dCol[i * 4 + 1] = 0.62; dCol[i * 4 + 2] = 0.22; dCol[i * 4 + 3] = amb * tw * (1 - Math.pow(t, 4)) * Math.min(1, p.e * 2);
    }
    dustGeo.attributes.position.needsUpdate = true; dustGeo.attributes.color.needsUpdate = true; dust.visible = live;
    // Guss: der Ring wächst entlang seines Umfangs, die Kante glüht und kühlt ab
    const g = seg(f, 0.25, 1) * 1.2;
    FA.U.uReveal.value = f >= 0.999 ? 2 : g;
    engr.visible = f >= 0.999;
    dirty = true;
  }

  /* ---------- Gravur: Textur auf der Innenseite (Ehering + Partnerring) ---------- */
  const ENGR_U = 0.725;                // wo auf dem Umfang die Gravur sitzt (sichtbare Innenwand)
  function mkEngr(rad, h, F, base, uOff = 0) {
    const cnv = document.createElement('canvas'); cnv.width = 4096; cnv.height = 256;
    const ctx = cnv.getContext('2d'), tex = new THREE.CanvasTexture(cnv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.wrapS = THREE.RepeatWrapping;
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, h, 256, 1, true), F.patch(new THREE.MeshStandardMaterial({
      map: tex, transparent: true, side: THREE.BackSide, metalness: 1, roughness: 0.8, color: 0x8a8078, envMapIntensity: 0.55, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -2 })));
    F.g.add(mesh);
    function draw(text, n, heartOn) {                    // Text (+ gezeichnetes Herz dahinter)
      ctx.clearRect(0, 0, cnv.width, cnv.height);
      const s = text.slice(0, n), fs = base * (text.length <= 10 ? 1 : 0.66), hs = heartOn ? fs * 0.62 : 0, gap = heartOn ? fs * 0.32 : 0;
      ctx.save();
      ctx.translate(cnv.width * (ENGR_U + uOff), cnv.height / 2); ctx.scale(-1, 1);
      ctx.font = `500 ${fs}px "Manrope", "Helvetica Neue", Arial, sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      const tw = ctx.measureText(text).width;
      ctx.translate(-(tw + gap + hs) / 2, 0);            // am ganzen Text ausgerichtet → Buchstaben entstehen an ihrem Platz
      const heart = (x, y) => { const w = hs, hh = hs * 0.92, t = y - hh * 0.42;
        ctx.beginPath(); ctx.moveTo(x + w / 2, t + hh * 0.28); ctx.bezierCurveTo(x + w / 2, t, x, t, x, t + hh * 0.3);
        ctx.bezierCurveTo(x, t + hh * 0.6, x + w / 2, t + hh * 0.8, x + w / 2, t + hh); ctx.bezierCurveTo(x + w / 2, t + hh * 0.8, x + w, t + hh * 0.6, x + w, t + hh * 0.3);
        ctx.bezierCurveTo(x + w, t, x + w / 2, t, x + w / 2, t + hh * 0.28); ctx.fill(); };
      const paint = (dx, dy) => { ctx.fillText(s, dx, dy); if (heartOn && n >= text.length) heart(tw + gap + dx, dy); };
      ctx.fillStyle = 'rgba(255,244,214,.35)'; paint(2, 3);   // Lichtkante
      ctx.fillStyle = 'rgba(110,78,34,.78)'; paint(0, 0);     // Graviergrund
      ctx.restore(); tex.needsUpdate = true; dirty = true;
    }
    return { mesh, draw };
  }
  const EA = mkEngr(R - 0.03, W * 0.6, FA, 120), E2 = mkEngr(R2 - 0.025, W2 * 0.62, F2, 112, -0.13);   // Partnerring: Gravur weiter oben, sonst verdeckt der Ehering sie
  const engr = EA.mesh;
  // Beispiel-Gravur für das Paar: im Herrenring ihr Name, im Damenring seiner, gleiches Datum
  const ENG_HE = 'Lena · 21.06.2025', ENG_SHE = 'Jonas · 21.06.2025';

  /* ---------- weicher Kontaktschatten ---------- */
  const sc2 = document.createElement('canvas'); sc2.width = sc2.height = 256;
  const g2 = sc2.getContext('2d'), grd = g2.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, 'rgba(46,32,22,.62)'); grd.addColorStop(.3, 'rgba(70,50,30,.26)'); grd.addColorStop(.6, 'rgba(120,90,40,.06)'); grd.addColorStop(1, 'rgba(120,90,40,0)');   // warm getönt: Gold wirft Licht zurück
  g2.fillStyle = grd; g2.fillRect(0, 0, 256, 256);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc2), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
  const shadow2 = new THREE.Mesh(shadow.geometry, shadow.material.clone()); shadow2.rotation.x = -Math.PI / 2; scene.add(shadow2);


  /* ---------- Steine: Brillant (Eheringe) → Memoire (Verlobungsringe) → farbig (Schmuckstücke) ---------- */
  // Brillant von oben, wie im Schmuckfoto: Tafel mit den 8 „Pfeilen“ des Pavillons, Stern-, Haupt- und Rundistfacetten.
  // Jede Facette bekommt eine eigene, bewusst gekippte Spiegelrichtung → sie fängt mal Softbox, mal schwarze Karte:
  // helles Weiß neben Grau und Schwarz, das beim Drehen umspringt (Szintillation).
  function brilliantGeo(full) {
    const pos = [], nor = [], col = [], TAU = Math.PI * 2, H = 0.11, rT = 0.3, rS = 0.4;
    const pt = (r, k, n, y) => { const a = k / n * TAU; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
    let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const facet = (a, b, c, tilt, twist) => {
      const cx = (a[0] + b[0] + c[0]) / 3, cz = (a[2] + b[2] + c[2]) / 3, th = Math.atan2(cz, cx) + twist, t = tilt * Math.PI / 180;
      const n = [Math.cos(th) * Math.sin(t), Math.cos(t), Math.sin(th) * Math.sin(t)];
      // Fläche nach oben orientieren
      const ux = b[0] - a[0], uz = b[2] - a[2], vx = c[0] - a[0], vz = c[2] - a[2];
      if (uz * vx - ux * vz < 0) { const q = b; b = c; c = q; }
      pos.push(...a, ...b, ...c);
      const r = rnd(), tint = r < 0.1 ? [0.8, 0.9, 1] : r < 0.18 ? [1, 0.93, 0.8] : r < 0.23 ? [1, 0.86, 0.94] : [1, 1, 1];
      for (let k = 0; k < 3; k++) { nor.push(...n); col.push(...tint); }
    };
    const C = [0, H, 0];
    for (let k = 0; k < 16; k++) {                          // Tafel: 8 Pfeile + 8 Zwischenfelder, jeweils innen/außen geteilt
      const m0 = pt(0.14, k, 16, H), m1 = pt(0.14, k + 1, 16, H), o0 = pt(rT, k, 16, H), o1 = pt(rT, k + 1, 16, H), arrow = (k >> 1) % 2 === 0;
      facet(C, m0, m1, arrow ? 34 : 9, arrow ? Math.PI : 0.6);
      facet(m0, o0, o1, arrow ? 40 : 16, arrow ? Math.PI + 0.5 : -0.7); facet(m0, o1, m1, arrow ? 27 : 6, arrow ? Math.PI - 0.5 : 0.9);
    }
    for (let k = 0; k < 16; k++) {                          // Sternfacetten
      const o0 = pt(rT, k, 16, H), o1 = pt(rT, k + 1, 16, H), s = pt(rS, k + 0.5, 16, H * 0.62);
      facet(o0, s, o1, k % 2 ? 22 : 31, k % 2 ? 0.4 : -0.4);
    }
    for (let k = 0; k < 16; k++) {                          // Haupt- und Rundistfacetten
      const o1 = pt(rT, k + 1, 16, H), s0 = pt(rS, k + 0.5, 16, H * 0.62), s1 = pt(rS, k + 1.5, 16, H * 0.62), g0 = pt(0.5, k + 0.5, 16, 0), g1 = pt(0.5, k + 1, 16, 0), g2 = pt(0.5, k + 1.5, 16, 0);
      facet(o1, s0, s1, 38, 0); facet(s0, g0, g1, k % 2 ? 46 : 52, -0.5); facet(s0, g1, s1, 43, 0.15); facet(s1, g1, g2, k % 2 ? 52 : 46, 0.5);
    }
    if (full) for (let k = 0; k < 16; k++) {                // Pavillon (Unterteil) – sichtbar bei Krappenfassung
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
  const AX = new THREE.Vector3(0, 1, 0), _m2 = new THREE.Matrix4();
  const at = phi => {                                      // Platz auf dem Umfang: x = Umfang, y = radial nach außen, z = quer zur Schiene
    const d = new THREE.Vector3(Math.cos(phi), 0, Math.sin(phi));
    return { d, q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(d, AX), d, AX)) };
  };
  const put = (b, rad, sc, lx, ly, lz) => _m.compose(_v.copy(b.d).multiplyScalar(rad), b.q, _s.setScalar(Math.max(sc, 1e-4))).multiply(_m2.makeTranslation(lx, ly, lz));

  /* A2 · Partnerring: Brillanten rundum im Kanal, von Körnern gehalten */
  const NS2 = 36, S2 = 0.168, RAD2 = OUT2 - CH_D - 0.012;
  const P2 = [...Array(NS2)].map((_, k) => at(k / NS2 * TAU));
  const st2 = new THREE.InstancedMesh(stoneGeo, stoneMat(), NS2), seat2 = new THREE.InstancedMesh(seatGeo, F2.seat, NS2), bead2 = new THREE.InstancedMesh(beadGeo, F2.gold, NS2 * 2);
  P2.forEach((b, k) => { seat2.setMatrixAt(k, put(b, RAD2, S2, 0, -0.02, 0)); bead2.setMatrixAt(k * 2, put(b, RAD2, S2, 0.52, 0.05, 0.36)); bead2.setMatrixAt(k * 2 + 1, put(b, RAD2, S2, 0.52, 0.05, -0.36)); });
  [st2, seat2, bead2].forEach(m => { m.frustumCulled = false; F2.g.add(m); }); st2.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  /* B · Verlobungsring: zwei gekordelte Golddrähte, Brillant in vier Krappen */
  const NT = 9, RB = 1.06, AB = 0.058, WR = 0.052;
  class Twist extends THREE.Curve {
    constructor(ph) { super(); this.ph = ph; }
    getPoint(t, o = new THREE.Vector3()) { const a = t * TAU, w = a * NT + this.ph, r = RB + AB * Math.cos(w); return o.set(Math.cos(a) * r, AB * Math.sin(w), Math.sin(a) * r); }
  }
  const bTwist = new THREE.Group(), bKnife = new THREE.Group(); FB.g.add(bTwist); FK.g.add(bKnife); bKnife.scale.setScalar(0.955);   // klassischer Solitär steht neben dem gekordelten
  [0, Math.PI].forEach(ph => bTwist.add(new THREE.Mesh(new THREE.TubeGeometry(new Twist(ph), small() ? 320 : 520, WR, 12, true), FB.band)));
  /* B2 · Alternative: Messerschliff-Schiene, zum Kopf hin breiter, Brillant in sechs Krappen */
  const TH_B = 0.6, RK = 0.98, WK = 0.2, TK = 0.12;
  {
    const prof = [];
    for (let i = 0; i <= N; i++) {                          // zwei flache Facetten treffen sich in einem feinen Grat
      const t = i / N, y = -WK / 2 + WK * t, u = Math.abs(2 * t - 1), ridge = Math.max(0, 1 - Math.sqrt(u * u + 0.002)) / 0.955;
      prof.push(new THREE.Vector2(RK + 0.02 + (TK - 0.02) * ridge, y));
    }
    for (let i = N; i >= 0; i--) { const t = i / N; prof.push(new THREE.Vector2(RK - 0.02 * Math.pow(Math.sin(Math.PI * t), 0.6), -WK / 2 + WK * t)); }
    prof.push(prof[0].clone());
    const g = new THREE.LatheGeometry(prof, SEG), pa = g.attributes.position;
    for (let i = 0; i < pa.count; i++) {                    // Schultern: Richtung Kopf höher und breiter
      const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x);
      let d = a + TH_B; d = Math.atan2(Math.sin(d), Math.cos(d));
      const k = Math.exp(-Math.pow(d / 0.6, 2)), r2 = RK + (r - RK) * (1 + 0.85 * k);
      pa.setXYZ(i, x / r * r2, y * (1 + 0.45 * k), z / r * r2);
    }
    g.computeVertexNormals(); bKnife.add(new THREE.Mesh(g, FB.band));
  }
  const up = new THREE.Vector3(0, 1, 0);
  function mkHead(n, SB, HG, rad, parent, F) {                  // Krappenfassung mit n Krappen
    const head = new THREE.Group(), sr = SB * 0.5, b = at(-TH_B);
    head.quaternion.copy(b.q); head.position.copy(b.d).multiplyScalar(rad);
    for (let i = 0; i < n; i++) {
      const a = (n === 4 ? Math.PI / 4 : 0) + i * TAU / n, c = Math.cos(a), sn = Math.sin(a);
      const p0 = new THREE.Vector3(c * 0.08, -0.02, sn * 0.08), p1 = new THREE.Vector3(c * sr * 1.05, HG + 0.03, sn * sr * 1.05), dir = p1.clone().sub(p0);
      const pw = n > 4 ? 0.8 : 1;
      const pr = new THREE.Mesh(new THREE.CylinderGeometry(0.026 * pw, 0.032 * pw, dir.length(), 8), F.gold);
      pr.position.copy(p0).add(p1).multiplyScalar(0.5); pr.quaternion.setFromUnitVectors(up, dir.clone().normalize());
      const claw = new THREE.Mesh(new THREE.SphereGeometry(0.044 * pw, 12, 8), F.gold); claw.position.set(c * sr * 0.944, HG + 0.05, sn * sr * 0.944);
      head.add(pr, claw);
    }
    const basket = new THREE.Mesh(new THREE.TorusGeometry(sr * 0.66, 0.02, 8, 32), F.gold); basket.rotation.x = Math.PI / 2; basket.position.y = HG * 0.52;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.1, 16), F.gold); head.add(basket, collar);
    const st = new THREE.Mesh(stoneFull, stoneMat()); head.add(st); parent.add(head);
    return { st, SB, HG };
  }
  const HB = [mkHead(4, 0.5, 0.29, RB + AB + WR - 0.03, bTwist, FB), mkHead(6, 0.38, 0.3, RK + TK * 1.85 - 0.03, bKnife, FK)];

  /* C · Memoire: Zargen mit Farbsteinen in wechselnden Größen, dazwischen polierte Goldteile */
  FC.g.add(new THREE.Mesh(lathe(0.99, 0.12, 0.085), FC.band));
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
  const stC = [];
  { let acc = -SEQ.reduce((a, e) => a + e[0], 0) * DICHT;
    SEQ.forEach(([r, gi, quer]) => {
      acc += r * DICHT; const b = at(-0.62 + acc / RA); acc += r * DICHT;
      const g = new THREE.Group(); g.quaternion.copy(b.q); g.position.copy(b.d).multiplyScalar(RA); g.position.y = quer;
      if (gi < 0) g.add(new THREE.Mesh(goldTeilGeo(r), FC.gold));
      else {
        const bz = new THREE.Mesh(bezGeo, FC.gold); bz.scale.set(r, 0.13, r);
        const lip = new THREE.Mesh(lipGeo, FC.gold); lip.scale.setScalar(r); lip.position.y = 0.065;
        const seat = new THREE.Mesh(seatGeo, FC.seat); seat.scale.setScalar(r * 1.5); seat.position.y = 0.066;
        const mat = stoneMat(); mat.color.copy(GEMS[gi]); mat.emissive.copy(GEMS[gi]).multiplyScalar(0.22);
        const st = new THREE.Mesh(stoneGeo, mat); g.add(bz, lip, seat, st); stC.push({ st, sc: r * 1.46 });
      }
      FC.g.add(g);
    });
  }

  /* ---------- D · Kettenanhänger: kommt nach dem Sortiment von rechts herein und hängt an einer feinen Ankerkette ---------- */
  const hangG = new THREE.Group(), pendG = new THREE.Group(), pivot = new THREE.Group(), HANG = 5;   // hangG = Aufhängepunkt oberhalb des Bildes → Pendel
  pendG.add(pivot); pendG.position.y = -HANG; hangG.add(pendG); scene.add(hangG); hangG.visible = false;
  const pGold = new THREE.MeshStandardMaterial(GOLD); metalMats.push(pGold);
  // Schiebeanhänger: die Kette läuft hinter der Scheibe durch (Ösen links/rechts auf Höhe des oberen Drittels)
  const CY = 0.13, LX = 0.22, BZ = -0.1, SL = 0.6;   // SL: Steigung der Kettenstränge (seitlich pro Höhe) – größer = flacherer, offenerer Winkel   // BZ: Tiefe der Kette hinter der Rückplatte (Rückseite bei -0.05, Glied ragt 0.034 vor)
  pivot.rotation.set(0.1, -0.15, 0);
  const link = new THREE.TorusGeometry(0.026, 0.0075, 6, 14); link.scale(1.5, 1, 1);
  const chainCurves = [-1, 1].map(sd => new THREE.CatmullRomCurve3([0, 1, 2, 3, 4, 5].map(() => new THREE.Vector3())));
  // Kette lebt mit: spread = Abstand der Stränge, lean = ein Strang spannt, der andere hängt durch, bow = seitliches Nachschleppen
  function shapeChain(spread, lean, bow) {
    chainCurves.forEach((c, ci) => { const sd = ci ? 1 : -1, k = spread * (1 + sd * lean), P = c.points;
      // Mitte, Öse und Rand drehen mit der Scheibe – sonst sticht die Kette beim Drehen vorn durch
      // Hinter der Öse steigt der Strang sofort schräg an (keine waagrechte Schulter) und läuft als gerade Diagonale nach oben → V statt Bogen
      P[0].set(0, CY, BZ); P[1].set(sd * LX, CY, BZ); P[2].set(sd * (LX + SL * 0.22), CY + 0.22, BZ - 0.02);
      for (let i = 0; i < 3; i++) P[i].applyEuler(pivot.rotation);
      const x0 = LX + SL * 0.22;   // Austritt am Scheibenrand; ab hier dieselbe Steigung SL
      P[3].set(sd * (x0 + SL * 0.6 * k) + bow * 0.6, CY + 0.82, -0.14); P[4].set(sd * (x0 + SL * 2 * (0.5 + 0.5 * k)) + bow, CY + 2.22, -0.25 - sd * lean * 0.25); P[5].set(sd * (x0 + SL * 4.4), 5, -0.4);
      c.updateArcLengths(); });
  }
  shapeChain(1, 0, 0);
  const chainCounts = chainCurves.map(c => Math.floor(c.getLength() / 0.066));
  const chain = new THREE.InstancedMesh(link, pGold, chainCounts[0] + chainCounts[1]); chain.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const _X = new THREE.Vector3(1, 0, 0), _q2 = new THREE.Quaternion();
  function layChain() {
    let n = 0;
    chainCurves.forEach((c, ci) => { for (let i = 0; i < chainCounts[ci]; i++) {
      const u = (i + 0.5) / chainCounts[ci], pt = c.getPointAt(u), tg = c.getTangentAt(u);
      _q.setFromUnitVectors(_X, tg); _q2.setFromAxisAngle(tg, i % 2 ? Math.PI / 2 : 0); _q.premultiply(_q2);
      chain.setMatrixAt(n++, _m.compose(pt, _q, _s.setScalar(1)));
    } });
    chain.instanceMatrix.needsUpdate = true;
  }
  layChain();
  {
    chain.frustumCulled = false; pendG.add(chain);
  }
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
    const pTex = new THREE.MeshStandardMaterial({ ...GOLD, roughness: 0.16 }); pTex.userData.rough = 0.09; metalMats.push(pTex);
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
    pivot.add(back, disc, cres, sts, seats, prongs, loop(-LX), loop(LX)); pivot.userData.rd = RD;
  }
  let swing = 0, swingV = 0, dropped = false, SW0 = 0.75, spr = 1, sprV = 0, lean = 0, bow = 0;

  let formA = 0;
  function setShapes(o) {
    // pair: Partnerring wird gegossen · p01: Paar → Verlobungsring · p12: Verlobungsring → Memoire · s2/sB/sC: Steine werden gefasst
    const glow = reduce ? 0 : 1, live = p => p > 0.001 && p < 0.999, hide = p => p > 0.001 ? p * 1.2 : -1, show = (p, lag) => p >= 0.999 ? 2 : p * 1.2 - lag;
    if (o.zw) { setShapesZwei(o, glow, live, hide, show); return; }
    if (o.form >= 0.999) FA.U.uReveal.value = 2;   // zweiter Auftritt kann FA verborgen haben (unter 1 setzt setForm den Guss)
    FC.U.uHide.value = -1; F2.g.scale.setScalar(1);
    FA.U.uHide.value = hide(o.p01); FA.U.uGlow.value = (o.form < 0.999 || live(o.p01)) ? glow : 0; FA.g.visible = o.p01 < 0.999;
    F2.U.uReveal.value = show(o.pair, 0.02); F2.U.uHide.value = hide(o.p01); F2.U.uGlow.value = (live(o.pair) || live(o.p01)) ? glow : 0; F2.g.visible = o.pair > 0.001 && o.p01 < 0.999;
    FB.U.uReveal.value = show(o.p01, 0.04); FB.U.uHide.value = hide(o.p12); FB.U.uGlow.value = (live(o.p01) || live(o.p12)) ? glow : 0; FB.g.visible = o.p01 > 0.001 && o.p12 < 0.999;
    FK.U.uReveal.value = show(o.p01, 0.04); FK.U.uHide.value = hide(o.p12); FK.U.uGlow.value = (live(o.p01) || live(o.p12)) ? glow : 0; FK.g.visible = o.p01 > 0.001 && o.p12 < 0.999;
    FC.U.uReveal.value = show(o.p12, 0.04); FC.U.uGlow.value = live(o.p12) ? glow : 0; FC.g.visible = o.p12 > 0.001;
    if (F2.g.visible) { P2.forEach((b, k) => { const t = ease(clamp((o.s2 * 1.3 - k / NS2) / 0.3)); st2.setMatrixAt(k, put(b, RAD2, S2 * t, 0, (1 - t) * 0.9, 0)); }); st2.instanceMatrix.needsUpdate = true; }
    HB.forEach((h, i) => { const t = ease(clamp(o.sB * 1.25 - i * 0.15)); h.st.scale.setScalar(Math.max(h.SB * t, 1e-4)); h.st.position.y = h.HG + (1 - clamp(o.sB * 1.6 - i * 0.2)) * 0.5; });
    stC.forEach((s, k) => { const t = ease(clamp((o.sC * 1.4 - k / stC.length) / 0.4)); s.st.scale.setScalar(Math.max(s.sc * t, 1e-4)); s.st.position.y = 0.05 + (1 - t) * 0.2; });
    dirty = true;
  }
  /* Zweiter Auftritt: genau eine Form (Lieblingsring) – beim Wechsel gießt sich die alte (zv) entlang des Umfangs in die neue (zn) um, zt = Fortschritt.
     Alle Formen sitzen dann auf derselben Mitte (uB ohne Versatz, siehe frame); der Partnerring ist schmaler und wird auf Eheringgröße gebracht. */
  const ZFORM = [FA, F2, FK, FB, FC];   // Reihenfolge = LIEBLINGSRINGE: ehering · steine · verlobung · kordel · memoire
  function setShapesZwei(o, glow, live, hide, show) {
    const t = o.zt, von = o.zv, nach = o.zn;
    ZFORM.forEach((F, i) => {
      const isN = i === nach, isV = i === von && von !== nach;
      F.g.visible = isN ? t > 0.001 : isV && t < 0.999;
      F.U.uReveal.value = isN ? show(t, 0.04) : 2;
      F.U.uHide.value = isV ? hide(t) : -1;
      F.U.uGlow.value = (isN || isV) && live(t) ? glow : 0;
    });
    F2.g.scale.setScalar(1.08);
    // Steine: in der alten Form gefasst, in der neuen setzen sie sich nach dem Guss
    const st = i => i === nach ? seg(t, 0.55, 1) : 1;
    if (F2.g.visible) { const s2 = st(1); P2.forEach((b, k) => { const v = ease(clamp((s2 * 1.3 - k / NS2) / 0.3)); st2.setMatrixAt(k, put(b, RAD2, S2 * v, 0, (1 - v) * 0.9, 0)); }); st2.instanceMatrix.needsUpdate = true; }
    [[HB[0], st(3)], [HB[1], st(2)]].forEach(([h, v]) => { const k = ease(clamp(v * 1.25)); h.st.scale.setScalar(Math.max(h.SB * k, 1e-4)); h.st.position.y = h.HG + (1 - clamp(v * 1.6)) * 0.5; });
    { const sC = st(4); stC.forEach((s, k) => { const v = ease(clamp((sC * 1.4 - k / stC.length) / 0.4)); s.st.scale.setScalar(Math.max(s.sc * v, 1e-4)); s.st.position.y = 0.05 + (1 - v) * 0.2; }); }
    dirty = true;
  }

  /* ---------- Choreografie ---------- */
  const YAW = -1.12;                      // Produktpose: schräg von vorn, Innenwand sichtbar
  const TURN = Math.PI * 2;
  const narrow = () => (scEl ? scEl.clientWidth : innerWidth) < 720;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const clamp = v => Math.min(1, Math.max(0, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (v, a, b) => clamp((v - a) / (b - a));

  let G = {};
  const scrollPos = () => scEl ? scEl.scrollTop : scrollY;
  const viewH = () => scEl ? scEl.clientHeight : innerHeight;
  const stageH = () => scEl ? scEl.clientHeight : host.clientHeight;   // Höhe der Sticky-Bühnen = Canvas = 100lvh (innerHeight schwankt mit der Browserleiste)
  function measure() {
    const base = scEl ? scEl.getBoundingClientRect().top - scEl.scrollTop : -scrollY;
    const m = el => { const r = el.getBoundingClientRect(), top = r.top - base; return { top, end: top + r.height - stageH() }; };
    G = { hs: m(hsEl), calm: calmPins.map(m) }; G.claim = G.calm[0];
  }

  function pendTarget(ringOut) {                                  // Anhänger in „Unikate“: rein von rechts, hängt mittig im freien Bereich (mobil: Bildschirmmitte), zieht nach oben weg
    const fam = G.calm[1]; if (!fam) return null;
    const y = scrollPos(), vh = viewH(), wide = !narrow();
    if (y < fam.top - vh || y > fam.top + vh * 1.6) return null;   // wartet ab Ende Sortiment rechts außerhalb des Bildes
    // Kein Pin: ab „Section füllt das Bild“ läuft der Anhänger 1:1 mit dem Inhalt nach oben (Pixel → Welteinheiten, ohne Glättung) wie normal gescrollter Inhalt
    const px = 2 * cam.position.z * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) / Math.max(1, stageH()), out = Math.max(0, y - fam.top) * px;
    // go: sobald der Memoire-Ring rechts aus dem Bild gerollt ist (spätestens, wenn die Section fast ganz im Bild steht), „erwischt“ die Schwerkraft den Anhänger; ab da läuft der Schwung frei, Scrollen bremst ihn nicht mehr
    return { x: wide ? (LAY.pend ?? LAY.left + 1.5) : 0, y: (wide ? 0.25 : 1.35) + out, go: ringOut || y >= fam.top - vh * 0.12, follow: out > 0 };
  }
  const EXIT1 = 2.5;
  function target() {
    const y = scrollPos(), wide = !narrow();
    const stX = wide ? LAY.left + 0.86 : 0, PX = wide ? 0.16 : 0.61, PS = wide ? PX * 1.75 : 0.84,   // mobil: PX so, dass das Paar optisch mittig steht (Partnerring wirkt durch die Perspektive größer)
      baseY = wide ? 0 : (LAY.y ?? 0.9), offX = -(wide ? 9 : 5);
    const o = { x: offX, y: baseY, yaw: 0, tilt: 0, spin: 0, rest: 0, sc: wide ? 1 : LAY.sc, zwei: false, form: 1, amb: 1, pair: 0, p01: 0, p12: 0, s2: 0, sB: 0, sC: 0, zw: 0, zv: 0, zn: 0, zt: 1, track: 0, station: -1, exit: 0 };
    const { hs } = G, vh = viewH();
    const cl = G.claim, formY = wide ? -0.15 : (LAY.formY ?? 0.55);   // mobil: Mitte zwischen Kopfzeile und sichtbarer Unterkante (mobileStack)
    // Tablet: Die Kamera steht fürs Sortiment weiter weg (wenig Platz neben dem Text) – im Typo-Satz den Ring so weit vergrößern, dass er wirkt wie am Desktop
    const formSc = wide ? Math.min(1.7, Math.max(1, (LAY.d ?? 9.4) / 9.4)) : 1;
    if (y <= cl.end) {                                     // 0 · Typo-Satz: Splitter → Ring entsteht in der Mitte
      const pin = clamp((y - cl.top) / Math.max(1, cl.end - cl.top));
      const f = seg(pin, 0.42, 0.95), amb = clamp((y - (cl.top - vh)) / (vh * 0.8));   // Splitter blenden ein, sobald der Satz ins Bild kommt
      Object.assign(o, { x: 0, y: formY, sc: formSc, yaw: lerp(0.9, YAW, ease(f)), spin: 0, rest: f, form: f, amb });
      return o;
    }
    if (y < hs.top) {                                      // 1 · fertiger Ring dreht sich frontal und rollt ins Sortiment
      const k = clamp((y - cl.end) / Math.max(1, hs.top - cl.end)), e = ease(k);
      Object.assign(o, { x: 0, y: lerp(formY, baseY, e), sc: lerp(formSc, o.sc, e), yaw: lerp(YAW, 0, ease(clamp(k * 2.5))), spin: -TURN * e, rest: 1, form: 1, pair: seg(k, 0.12, 0.95) });   // beim Rollen entsteht der Partnerring
      return o;
    }
    if (y <= hs.end) {                                     // 3 · Sortiment, horizontal: 3 Stationen
      const P = clamp((y - hs.top) / Math.max(1, hs.end - hs.top)) * 3;
      const s = Math.min(2, Math.floor(P)), q = P - s;
      o.station = s; o.x = stX; o.rest = 1; o.pair = 1;
      let rolled = 1 + s, roll = 0, turn = 0, prog = 0;
      // Verwandlung beim Rollen (Form) und direkt nach dem Ankommen (Steine), danach steht der fertige Ring, während man liest
      if (s === 0) { turn = seg(q, 0, 0.1) - seg(q, 0.9, 1); o.s2 = seg(q, 0.06, 0.45); }
      else {
        roll = ease(seg(q, 0, 0.22)); rolled = s + roll;
        turn = seg(q, 0.22, 0.3) - (s < 2 ? seg(q, 0.9, 1) : 0); prog = seg(q, 0.25, 0.55);
      }
      if (s === 1) { o.p01 = roll; o.s2 = 1 - seg(q, 0, 0.05); o.sB = prog; }   // zwei Solitäre nebeneinander: Paar bleibt links versetzt (PS; mobil: links und rechts gleich viel Rand)   // Paar → gekordelter Verlobungsring
      if (s === 2) { o.p01 = 1; o.p12 = roll; o.sB = 1 - seg(q, 0, 0.05); o.sC = prog; }                    // → Memoire mit Farbsteinen
      o.track = s === 0 ? 0 : (s - 1) + roll;
      o.spin = -TURN * rolled;                             // rollt nach rechts: eine Umdrehung je Station
      const pose = ease(clamp(turn)); o.yaw = lerp(0, YAW, pose);
      o.x = [stX - PX * o.sc, stX - PS * o.sc, stX][s] * pose;           // rollt genau mittig (Desktop wie mobil), an seinen Platz gleitet der Ring erst mit der Drehung in die Produktpose
      if (s === 2) {                                       // Ende der letzten Station: Unikat dreht sich frontal und rollt schon nach rechts los
        const ex = ease(seg(q, 0.8, 1)); o.exit = seg(q, 0.8, 1);
        o.x += ex * EXIT1; o.spin -= ex * EXIT1 / OUT; o.yaw *= 1 - ease(seg(q, 0.8, 0.9));
      }
      return o;
    }
    // 5 · zweiter Auftritt (Statement → Wir → Garantien), sobald der Ring unter dem Statement wartet
    const z2 = auftrittPose(zwei(y, o), o); if (z2) return z2;
    // 4 · Ende: Ring rollt aus dem Bild nach rechts
    const k = clamp((y - hs.end) / viewH()), e = ease(k);
    Object.assign(o, { exit: 1, x: stX + EXIT1 + e * 6.5, yaw: 0, spin: -TURN * 3 - (EXIT1 + e * 6.5) / OUT, rest: 1 - k, pair: 1, p01: 1, p12: 1, sC: 1, track: 2, station: 2 });
    return o;
  }

  /* ---------- 5 · Zweiter Auftritt (ohne Pin) ----------
     Der einzelne Ehering kommt rechts unter dem Statement hervor, wandert neben „Zwei mit Herz & Haltung“, hinter Sarah & Sascha durch
     (die Personen liegen über dem Canvas, die quarzgraue Fläche darunter) auf ihre linke Seite, wird klein und rollt auf der Linie unter
     den Kennzahlen (falls vorhanden) – dabei legt er sie frei. Dann dreht er sich in die Mitte der Garantie-Bühne (GarantienRingSection,
     data-rr="ziel"). Dort bleibt er (scrollt mit der Seite); die Garantie-Knöpfe fahren ihn in Nahansichten (garantie() unten, Vue ruft es auf).
     Er hat die Form des Lieblingsrings; das Icon in der Kopfzeile wählt einen anderen, dann gießt er sich um (lieblingsring() unten).
     Wegpunkte = Punkte auf der Seite (live aus dem Layout gemessen) + Bildschirmhöhe f, auf der der Ring sie erreicht → Scrollposition.
     Zwischen zwei Wegpunkten gleitet der Ring über die Seite; er hängt am Inhalt, nicht am Bildschirm. Desktop ab lg (zweispaltig),
     darunter pendelt er nur hin und her. Bei „Bewegung reduzieren“ steht er ohne Weg direkt auf der Garantie-Bühne. */
  // Elemente werden live gesucht: Rendert Vue eine Section neu (Hot-Reload, neue Inhalte), hingen sonst abgehängte Knoten im Weg –
  // der Ring flöge nach oben links (Maße 0) und .ring-da landete auf der alten Garantie-Section (Headline + Knöpfe blieben unsichtbar)
  const Z = {}, FREI = {}, COLL = { box: null, els: [] };
  function fassen() {
    const q = s => root.querySelector(s);
    Object.assign(Z, { stmt: q('[data-rr="statement"]'), kopf: q('[data-rr="kopf"]'), bild: q('[data-rr="bild"]'),
      fakten: q('[data-rr="fakten"]'), stimmen: q('[data-rr="stimmen"]'), ziel: q('[data-rr="ziel"]') });
    // Freilegen: Textspalte von „Zwei mit Herz & Haltung“ (h: Eyebrow, Headline, Absätze) und Kennzahlen (f) erscheinen erst, wo der Ring über sie gefahren ist
    // s: Statements von Sarah & Sascha (Zitat + Name) – mobil legt der Ring sie frei, während er auf dem Trenner zwischen ihnen rollt
    Object.assign(FREI, { h: [...root.querySelectorAll('[data-rr="text"]')], f: Z.fakten ? [...Z.fakten.querySelectorAll('[data-rr-frei]')] : [],
      s: Z.stimmen ? [...Z.stimmen.querySelectorAll('blockquote, figcaption')] : [],
      n: [...root.querySelectorAll('[data-rr="notiz"]')] });   // n: Handschrift-Notizen unter Sarah & Sascha – mobil erst sichtbar, wenn sie in den Ring kommen
    // Collage unter Sarah & Sascha (WirCollage): am Desktop erscheinen Bilder und Notizen erst, wenn der Ring vorbeikommt
    COLL.box = q('[data-rr="collage"]'); COLL.els = COLL.box ? [...COLL.box.querySelectorAll('[data-rr-c]')] : [];
  }
  fassen();
  const veraltet = () => Object.values(Z).some(el => el && !el.isConnected) || (!Z.ziel && root.querySelector('[data-rr="ziel"]'))
    || (COLL.box ? !COLL.box.isConnected : !!root.querySelector('[data-rr="collage"]'));
  const karteEl = () => Z.ziel && Z.ziel.querySelector('[data-rr="karte"]');
  const Z_HEAD = 0.62;          // Krappenfassung des Verlobungsrings ragt so weit über die Schiene hinaus (Welt, Maßstab 1)
  const Z_IN = 0.94;            // engste Innenweite aller drei Modelle (Welt, Maßstab 1)
  /* Garantie-Ansichten: Pose relativ zur Ankunft (dx/dy: Versatz in Ringradien, k: Vergrößerung, yaw/tilt/spin: Drehung).
     Der Ring zielt dabei auf den Brennpunkt: Mitte der Bühne, mit Karte die Mitte zwischen Bühnen-Oberkante und Karte.
     fz: Fassung (bzw. Ringkopf) genau in den Brennpunkt – aus der Projektion gerechnet, nicht geschätzt.
     fit: Ring samt Fassung (Hülle über eine volle Drehung) mittig auf der Bühne – senkrecht zwischen Headline und Karte, waagerecht in der Bühnenmitte –,
          bei Bedarf kleiner, damit er in Höhe und Breite ganz ins Bild passt (gleicher Abstand oben/unten bzw. links/rechts, auch beim Drehen).
     nah: mit fit – Detailaufnahme, füllt die Höhe zwischen Headline und Karte, läuft links/rechts über den Rand (nah 1 = voll). */
  const GV_POSE = {   // Werte nach Screenshots abgestimmt (Desktop 1440×900, mobil 390–444 breit)
    null: { dx: 0, dy: 0, k: 1, yaw: -0.5, tilt: 0.28, spin: 0, auf: 0, fz: 0, fit: 0, nah: 0 },                    // Übersicht: Dreiviertelansicht, Fassung oben
    groesse: { dx: 0, dy: 0, k: 1, yaw: 0, tilt: 0, spin: 0, auf: 0, fz: 0, fit: 0, nah: 0 },      // frontal, Blick durch den Ring; Ringmitte = Bühnenmitte (mobil über der Karte, s. garantie())
    fassung: { dx: 0, dy: 0, k: 2.2, yaw: 0.35, tilt: 0.62, spin: 0, auf: 1, fz: 1, fit: 0, nah: 0 },       // schräg von oben, Fassung bzw. Ringkopf mittig zwischen Headline und Karte
    oberflaeche: { dx: 0, dy: 0, k: 3, yaw: 0, tilt: -1.42, spin: -Math.PI / 2, auf: 1, fz: 0, fit: 1, nah: 1 }  // Detailaufnahme: Ring liegt fast flach, so hoch wie der Platz zwischen Headline und Karte, breiter als der Bildschirm, vorn die Schiene; dreht sich langsam – Licht läuft über das Gold
  };
  /* Projektion eines Punkts des Rings (lokal, Maßstab 1, Fassung oben) auf den Bildschirm, für Ringmitte (cx, cy) in Bildschirm-px */
  const _hp = new THREE.Vector3(), _hc = new THREE.Vector3(), _he = new THREE.Euler();
  function ringPunkt(cx, cy, sc, tilt, yaw, lx, ly, lz) {
    toWorld(cx, cy, _hc); _he.set(tilt, yaw, 0, 'YXZ');
    _hp.set(lx, ly, lz).multiplyScalar(sc).applyEuler(_he).add(_hc).project(cam);
    const hr = host.getBoundingClientRect();
    return { x: hr.left + (_hp.x + 1) / 2 * hr.width, y: hr.top + (1 - _hp.y) / 2 * hr.height, hinten: _hp.z > 1 };   // hinten: hinter der Kamera (Projektion ungültig)
  }
  /* Ausdehnung des Rings auf dem Bildschirm über eine volle Drehung (Hülle: Kreis mit Radius Schiene + Fassung, beide Kanten der Schiene): o/un senkrecht, l/re waagerecht */
  function ringHuelle(cx, cy, sc, tilt, yaw) {   // in der Detailaufnahme (GV.nah) ohne Fassung – vergrößert bläht sie die Hülle nach vorn auf, der Ring säße zu hoch
    let o = Infinity, un = -Infinity, l = Infinity, re = -Infinity; const rr = OUT + kopf() * (1 - clamp(GV.nah));
    for (let i = 0; i < 32; i++) { const a = i / 32 * TAU;
      for (const z of [-W / 2, W / 2]) { const p = ringPunkt(cx, cy, sc, tilt, yaw, Math.cos(a) * rr, Math.sin(a) * rr, z); if (p.hinten) continue; o = Math.min(o, p.y); un = Math.max(un, p.y); l = Math.min(l, p.x); re = Math.max(re, p.x); } }
    return { o, un, l, re };
  }
  const GV = { ...GV_POSE.null }; let gvTw = null;
  const ATM = { t0: null, k: 1 }, ATM_A = 0.07, ATM_P = 3.6;   // Ringgröße „atmet“: ±7 %, eine Runde in 3,6 s
  const GV_K = 1;               // Vergrößerung in der Ringgrößen-Ansicht (für das Maß, s. --ring-innen)
  const Z_TOP = Math.PI / 2 - TH_B;   // Drehung, bei der Fassung bzw. Farbsteine oben sitzen (über dem Text, nicht davor)
  const ZI = ['ehering', 'steine', 'verlobung', 'kordel', 'memoire'];   // wie LIEBLINGSRINGE (useLieblingsring.ts)
  const ZF = { von: Math.max(0, ZI.indexOf(opts.lieblingsring)), nach: 0, t: 1 }; ZF.nach = ZF.von; let modTw = null;   // von → nach, t: Umgießen
  /* Kettenanhänger als Lieblingsstück: Im zweiten Auftritt nimmt eine Kopie der Anhänger-Scheibe (ohne Kette) den Platz des Rings ein –
     gleiche Mitte, Außenrand = Außenrand des Rings. Sie liegt in spinG und rollt deshalb wie eine Münze denselben Weg; Sichel rechts, wenn
     der Ring die Fassung oben hätte (Z_TOP). Wechsel Ring ↔ Anhänger: das alte Stück schrumpft weg, das neue springt auf (ANH.k 0 → 1).
     ZF behält die letzte Ringform. Die Kette und das Pendel in „Unikate“ bleiben davon unberührt. */
  const ANH = { k: opts.lieblingsring === 'anhaenger' ? 1 : 0, ziel: opts.lieblingsring === 'anhaenger', wahl: opts.lieblingsring === 'anhaenger' }; let anhTw = null;
  // wahl: Anhänger ist das Lieblingsstück · ziel: Anhänger steht gerade auf der Bühne. In der Ringgrößen-Ansicht steht immer ein Ring (letzte Ringform, ZF) –
  // an einem Anhänger lässt sich kein Innenmaß zeigen; verlässt man die Ansicht, springt der Anhänger wieder auf.
  let gvId = null;   // aktuelle Garantie-Ansicht (null = Übersicht)
  const pendZ = new THREE.Group(); pivot.children.forEach(c => pendZ.add(c.clone()));
  pendZ.scale.setScalar(OUT / pivot.userData.rd); pendZ.rotation.z = -Z_TOP; pendZ.visible = false; spinG.add(pendZ);
  const backOut = t => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const ZS = { frei: { h: null, f: null, s: null, n: null }, coll: null, ziel: false, mass: false, da: false, bild: null, vorText: false, px: null };   // px: Ringmitte + Radius auf dem Bildschirm (für den Auftritt)   // bild: Deckkraft des Freistellers (null = normal)   // frei je Gruppe: -1e5 verborgen · { y } / { x } Bildschirmkante des Freilegens · null alles sichtbar
  let zLay = null;
  const FALL = { t0: null, p: 0 }, FALL_MS = 1300;   // Fall des Rings in die Textspalte (zeitgesteuert)
  const _zw = new THREE.Vector3();
  const ppu = () => host.clientHeight / (2 * cam.position.z * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)));   // Pixel je Welteinheit (Ebene z = 0)
  const remPx = () => LAY.rem || parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const kopf = () => !ANH.ziel && (ZI[ZF.nach] === 'verlobung' || ZI[ZF.nach] === 'kordel') ? Z_HEAD : 0;   // nur die beiden Solitäre (klassisch und gekordelt) haben eine hohe Fassung über der Schiene
  /* Ring auf der Garantie-Bühne: Ring samt Fassung passt mit Luft hinein. rBig: Größe hinter Sarah & Sascha (wie bisher etwa 31rem bzw. 44 % der Breite). */
  function zweiLayout() {
    if (!Z.ziel) return;
    const rem = remPx(), u = ppu(), W = host.clientWidth, st = Z.ziel.getBoundingClientRect();
    const rFin = Math.max(3 * rem, Math.min(st.width * 0.45, st.height * 0.94 * OUT / (2 * OUT + kopf())));
    const sc = rFin / (OUT * u);
    Z.ziel.style.setProperty('--ring-innen', (2 * Z_IN * 0.98 * sc * GV_K * u).toFixed(1) + 'px');   // Innenmaß in der Ringgrößen-Ansicht
    zLay = { sc, rFin, rM: 2.6 * rem, rBig: W >= 64 * rem ? Math.min(W * 0.34, 31 * rem) : W * 0.44 };
  }
  function zwei(y, o) {
    if (veraltet()) { fassen(); zweiLayout(); }
    const wide0 = host.clientWidth >= 64 * remPx();
    for (const g in FREI) ZS.frei[g] = FREI[g].length && !reduce ? -1e5 : null;
    ZS.ziel = false; ZS.mass = false; ZS.da = false; ZS.bild = reduce ? null : 0; ZS.vorText = false; ZS.px = null;
    ZS.coll = wide0 && !reduce && COLL.els.length ? COLL.els.map(() => false) : null;   // Collage: am Desktop verborgen, bis der Ring kommt
    if (!Z.stmt || !Z.ziel || !zLay) return null;
    const vh = viewH(), top0 = scEl ? scEl.getBoundingClientRect().top : 0, sr = Z.stmt.getBoundingClientRect();
    if (sr.bottom - top0 > vh * 2.5) return null;            // Statement noch weit unten
    const W = host.clientWidth, rem = remPx(), u = ppu(), doc = py => py - top0 + y, K = [];
    let yawOff = 0;                                           // volle Drehungen, die der Ring schon gemacht hat (sonst dreht er sie zurück)
    const add = (x, py, f, r, yaw, ex) => K.push({ x, y: doc(py), f, r, yaw: yaw + yawOff, ...ex });
    const st = Z.ziel.getBoundingClientRect(), rFin = zLay.rFin;
    const zx = st.left + st.width / 2, zy = st.top + st.height / 2 + kopf() / 2 * zLay.sc * u;   // Ankunft: Ring samt Fassung mittig auf der Bühne
    const wide = wide0 && Z.kopf && Z.bild;   // Kennzahlen/Stimmen optional (sind derzeit nicht in „Wir“)
    const rBig = zLay.rBig;                                   // hinter Sarah & Sascha sehr groß
    // bleibt groß hinter den beiden, bis die Oberkante des Bildes an die Kopfzeile stößt – dann wandert er weiter
    const headB = root.querySelector('.top')?.getBoundingClientRect().bottom || top0;
    const bildWeg = b => doc(b.top) + top0 - headB;
    // volle Größe erst, wenn das Bild von Sarah & Sascha ganz im Bild ist (Unterkante am unteren Rand); spätestens kurz bevor er weiterwandert
    const bildGanz = b => Math.min(doc(b.bottom) - vh, bildWeg(b) - vh * 0.1);
    /* Textspalte „Zwei mit Herz & Haltung“: Der Ring kommt links bündig mit dem Text unter dem Statement hervor und fährt an der linken Kante
       hinunter bis in die letzte Zeile, dreht sich dabei; der Text erscheint hinter ihm (von oben). Danach geht er schräg direkt hinter Sarah & Sascha. */
    function textWeg(rMax, k, frueh = false) {
      const rg = document.createRange(), box = el => (rg.selectNodeContents(el), rg.getBoundingClientRect());
      const ht = box(Z.kopf), boxes = FREI.h.map(box), tR = Math.max(ht.right, ...boxes.map(r => r.right)), tT = Math.min(...boxes.map(r => r.top));
      const lastEl = FREI.h[FREI.h.length - 1].lastElementChild || FREI.h[FREI.h.length - 1], lb = box(lastEl);
      const rH = Math.min(rMax, ht.height * k), hx = ht.left + rH;                                        // linksbündig mit dem Text
      const ly = lb.bottom + rem * 0.75 + rH;                                                             // landet unter der letzten Zeile („tun.“), verdeckt nichts
      // Fall (zeitgesteuert, nicht am Scroll): sobald die letzte Zeile („tun.“) im Bild ist (spätestens wenn der Textanfang bei 20 % steht),
      // fällt der Ring von der Statement-Kante herunter – die Landung ist also immer zu sehen
      // Mobil (frueh): Der Text ist einspaltig und lang – dort fällt der Ring spätestens, wenn die Statement-Unterkante bei 65 % der Höhe steht
      const sT = Math.min(doc(ly) - vh * 0.9, doc(tT) - vh * 0.2, frueh ? doc(sr.bottom) - vh * 0.65 : Infinity);
      // wartet links im Statement (verdeckt). Nach einem Auftritt (Wahl unter dem Statement) liegt er sichtbar direkt darunter –
      // dort ist Platz, weil die Textspalte bis zum Fall verborgen ist – und fällt von da aus
      add(hx, AUF.an ? sr.bottom + rH + rem * 0.5 : sr.bottom - rH - rem, 0, rH, 0, { spin: AUF.an ? Z_TOP : 0, sFix: sT });
      const secT = doc(Z.kopf.closest('section').getBoundingClientRect().top);                           // Section oben am Bildschirmrand
      add(hx, ly, 0, rH, -TAU, { fall: true, top: 1.2, bild0: true, sFix: Math.max(sT + vh * 0.05, secT) });   // fällt, dreht sich, landet unter der letzten Zeile mit der Fassung oben – bleibt dort, bis die Section oben ankommt
      yawOff = -TAU;
    }
    if (!reduce) {
      if (wide) {
        const b = Z.bild.getBoundingClientRect();
        const r1 = Math.min(9 * rem, b.width * 0.24), rS = 2.25 * rem, bx = b.left + b.width / 2;
        textWeg(6 * rem, 0.42);
        // Hinter den beiden: so groß wie möglich, aber samt Fassung ganz im Bild – zu dem Zeitpunkt, an dem die Bildoberkante an der Kopfzeile steht
        // (rD: Radius; Höhe = Schiene + Fassung = rD · (2 + kh); mittig zwischen Kopfzeile und unterem Rand, je 1,5rem Luft)
        const kh = kopf() / OUT, frei = top0 + vh - headB, rD = Math.min(rBig, (frei - 3 * rem) / (2 + kh));
        const by = b.top + (frei - rD * (2 + kh)) / 2 + rD * (1 + kh);
        add(bx, by, 1, rD, -Math.PI, { top: 1.2, bild1: true, tempo: 0.3, sMin: bildGanz(b) });   // schräg direkt hinter die beiden (zügig): groß, Diamant oben, sie blenden dabei auf
        add(bx, by, 1, rD, -TAU, { halt: true, sFix: bildWeg(b) });        // dreht sich groß hinter ihnen (nur um die Hochachse, Diamant bleibt oben)
        // Danach fliegt er über die Notizen: Name („Sarah & Sascha Vollgold“) → Collage („Familienbetrieb …“ → „Seit 1955“ → „2 Goldschmieden“).
        // Er umschließt jede Notiz (liegt hinter der Schrift) und erreicht sie, wenn sie etwa in der Bildschirmmitte steht.
        const nts = [...root.querySelectorAll('[data-rr="notiz"], [data-rr="cnotiz"]')];
        if (nts.length) nts.forEach((p, i) => { const t = (p.querySelector('span') || p).getBoundingClientRect();
          const rN = Math.min(7 * rem, Math.max(3 * rem, Math.hypot(t.width, t.height) / 2 + rem));
          add(t.left + t.width / 2, t.top + t.height / 2, 0.5, rN, -TAU, { dSpin: i % 2 ? -1.2 : 1.2, tempo: i ? 0.8 : 0.3, ci: p.dataset.rrI }); });
        else add(b.left, b.top + b.height * 0.74, 1, r1 * 0.45, -TAU, { dSpin: 1, tempo: 0.3 });    // links neben den beiden (zügig)
        if (Z.fakten) { const fk = Z.fakten.getBoundingClientRect();
          const lineY = Z.fakten.firstElementChild.getBoundingClientRect().bottom - 0.5;   // Linie unter den Kennzahlen = Boden
          add(fk.left, lineY - rS, 1, rS, -TAU, { dSpin: 0.8, roll0: 'f', tempo: 0.3 });       // Anfang der Linie (zügig)
          add(fk.right, lineY - rS, 1, rS, -TAU, { lin: true, roll: 'f', tempo: 0.6 }); }     // rollt nach rechts, Kennzahlen erscheinen
        if (Z.stimmen) { const v = Z.stimmen.getBoundingClientRect(), vx = v.left + v.width / 2;
          add(vx, v.top - rS * 1.5, 0.3, rS, -TAU, { dSpin: -1 });                           // über der Mitte zwischen den Stimmen
          add(vx, v.bottom + rS, 0.6, rS, -Math.PI, { dSpin: -2 }); }                        // fällt senkrecht hindurch, dreht sich dabei
      } else {
        // Mobil/Tablet (einspaltig): gleiche Idee – Text freilegen, hinter den beiden durch, auf den Linien rollen
        const rM = zLay.rM, rS = 1.5 * rem, rg = document.createRange();
        if (Z.kopf && FREI.h.length) textWeg(rM, 0.45, true);
        else add(W / 2, AUF.an ? sr.bottom + rM + rem * 0.5 : sr.bottom - rM - rem, 0.62, rM, 0, { spin: 0 });
        if (Z.bild) { const b = Z.bild.getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height * 0.42;
          add(bx, by, 1, rBig, -Math.PI, { top: 1.2, bild1: true, tempo: 0.3, sMin: bildGanz(b) });         // schräg direkt mittig hinter die beiden (zügig): sehr groß, Diamant oben, sie blenden dabei auf
          add(bx, by, 1, rBig, -TAU, { halt: true, sFix: bildWeg(b), notiz: true }); }        // dreht sich groß hinter ihnen (nur um die Hochachse, Diamant bleibt oben); danach ziehen die Notizen durch ihn hindurch
        // Kennzahlen stehen mobil untereinander, links frei (Spur des Rings): Er fährt links an ihnen hinunter, dreht sich dabei und legt sie
        // von oben frei (wie die Textspalte beim Fall); er bleibt dabei etwa auf gleicher Bildschirmhöhe, die Kennzahlen ziehen an ihm vorbei
        if (Z.fakten) { const fk = Z.fakten.getBoundingClientRect(), fx = fk.left + rS;
          add(fx, fk.top + rS, 0.6, rS, -TAU, { dSpin: 1, v0: 'f', tempo: 0.3 });           // oben links neben „1955“ (zügig)
          add(fx, fk.bottom - rS, 0.6, rS, -TAU, { dSpin: -2.5, v1: 'f' }); }               // hinunter bis auf die letzte Linie
        const sti = Z.stimmen ? [...Z.stimmen.children] : [];
        if (sti.length > 1) { const t2 = sti[1].getBoundingClientRect(), sepY = t2.top + 0.5;   // Trenner = Linie über dem zweiten Statement
          const rL = Math.min(3 * rem, W * 0.12);                                            // wird auf dem Weg dorthin wieder größer
          add(t2.left + rL, sepY - rL, 0.6, rL, -TAU, { dSpin: 1, roll0: 's' });
          add(t2.right - rL, sepY - rL, 0.4, rL, -TAU, { lin: true, roll: 's' }); }          // rollt auf dem Trenner zwischen Sarah und Sascha nach rechts, legt dabei beide Statements frei
        else if (sti.length) { const v = Z.stimmen.getBoundingClientRect(); add(W / 2, v.top + v.height / 2, 0.5, rS, -TAU, { dSpin: -1 }); }
      }
    }
    // Ziel: mittig auf der Garantie-Bühne (Fassung oben) – spätestens, wenn die Section bündig unter der Kopfzeile steht
    const sAn = doc(Z.ziel.closest('section').getBoundingClientRect().top) + top0 - headB;
    add(zx, zy, 0.5, rFin, 0, { fin: true, sMax: sAn });
    // Scrollposition je Wegpunkt; Drehung: Rollen exakt aus der Strecke (Abrollen ohne Rutschen), am Ende Fassung nach oben
    K.forEach((k, i) => {
      // nie springen: jede Strecke bekommt Scrollweg im Verhältnis zu ihrer Länge (im Mittel höchstens ~1,8 px Weg je px Scrollen; feste Zeitpunkte sFix ausgenommen), mindestens 10 % Bildschirmhöhe
      k.s = Math.max(k.sFix ?? k.y - k.f * vh, k.sMin ?? -Infinity);
      if (i) { const p = K[i - 1], d = Math.hypot(k.x - p.x, k.y - p.y) + Math.abs(k.r - p.r); k.s = Math.max(k.s, p.s + (k.sFix !== undefined ? 1 : k.gap ?? Math.max(vh * 0.08, d * 0.55 * (k.tempo || 1)))); }
      if (!i) { k.spin = k.spin || 0; return; }
      const p = K[i - 1];
      if (k.roll) k.spin = p.spin - (k.x - p.x) / k.r;
      else if (k.dSpin) k.spin = p.spin + k.dSpin;
      else if (k.fin) k.spin = Z_TOP + Math.floor((p.spin - Math.PI - Z_TOP) / TAU) * TAU;
      else if (k.halt) k.spin = p.spin;   // dreht sich nur um die Hochachse, Fassung bleibt oben
      else if (k.top) k.spin = Z_TOP + Math.floor((p.spin - k.top - Z_TOP) / TAU) * TAU;   // dreht mindestens k.top weiter und landet mit der Fassung oben
    });
    // Obergrenzen (sMax): Ziel früher erreichen – die Strecken davor werden rückwärts gestaucht (bleiben stetig, nur zügiger), feste Punkte (sFix) bleiben
    for (let i = K.length - 1; i > 0; i--) {
      const k = K[i]; if (k.sMax !== undefined && k.s > k.sMax) k.s = Math.max(k.sMax, K[i - 1].s + 1);
      if (i < K.length - 1 && k.sFix === undefined) k.s = Math.min(k.s, K[i + 1].s - vh * 0.04);
    }
    for (let i = 1; i < K.length; i++) K[i].s = Math.max(K[i].s, K[i - 1].s + 1);   // nie rückwärts
    const last = K[K.length - 1], kf = K.find(q => q.fall);
    if (import.meta.env && import.meta.env.DEV) window.__rrK = K;
    // Fall: startet einmal, sobald die Scrollposition erreicht ist, und läuft dann von selbst (FALL_MS); erst weit oberhalb wieder zurückgesetzt
    if (kf) { const now = performance.now();
      if (FALL.t0 === null && y >= K[0].s && !AUF.lauf) FALL.t0 = y > kf.s + vh * 0.5 ? now - FALL_MS : now;   // schon weit darüber hinaus (Sprung per Link) → gilt als gelandet
      else if (FALL.t0 !== null && y < K[0].s - vh * 0.8) FALL.t0 = null;
      FALL.p = FALL.t0 === null ? 0 : clamp((now - FALL.t0) / FALL_MS); } else FALL.p = 1;
    // vor: Ring wartet noch auf den Fall. Normal verdeckt hinter dem Statement (kein Ring). Nach einem Auftritt (Wahl unter dem Statement)
    // bleibt er dort sichtbar liegen (park), sobald er ins Bild kommt – Statement + Wahl liegen dann unter dem Canvas (frame)
    const vor = !reduce && y < K[0].s && !(kf && FALL.t0 !== null);
    const park = vor && AUF.an && (AUF.lauf || K[0].y - y + top0 - K[0].r < top0 + vh);
    if (reduce ? y < last.s - vh * 0.6 : vor && !park) return null;
    const yE = kf && FALL.p < 1 ? Math.min(y, kf.s - 0.5) : y;   // solange er fällt, wartet der restliche Weg
    let a = last, b = last, k = 0;
    for (let i = 0; i < K.length - 1; i++) if (yE < K[i + 1].s) { a = K[i]; b = K[i + 1]; k = clamp((yE - a.s) / (b.s - a.s)); break; }
    if (b.fall) k = FALL.p;
    const e = b.fall ? k * k : b.lin ? k : k * k * (3 - 2 * k);   // Fall: Schwerkraft (immer schneller) · sonst weiche S-Kurve, kein Ruck beim Scrollen
    const px = lerp(a.x, b.x, e), r = lerp(a.r, b.r, e);
    let py = lerp(a.y, b.y, e) - y + top0;
    if (!wide0 && !reduce && !vor) py = Math.min(py, top0 + vh - r - 0.75 * rem);   // mobil: nie unten aus dem Bild – wartet am unteren Rand, bis sein Ziel hochkommt
    // Garantie-Ansicht: greift erst kurz vor der Ankunft (beim Zurückscrollen löst er sich wieder daraus)
    const an = reduce ? 1 : sstep(last.s - vh * 0.35, last.s, y);
    let gx = px, gy = py, gr = r;
    if (an > 0) {
      const kr = GV.auf > 0 && karteEl() ? karteEl().getBoundingClientRect() : null;
      const fy = kr ? (st.top + kr.top) / 2 - st.top - st.height / 2 + kopf() / 2 * zLay.sc * u : 0;   // Brennpunkt über der Karte (relativ zur Ankunft)
      gx += (GV.dx * rFin) * an; gy += (GV.dy * rFin + fy * GV.auf) * an; gr *= 1 + (GV.k - 1) * an;
      if (GV.fz > 0 || GV.fit > 0) {
        const tiltR = GV.tilt * an, yawR = lerp(a.yaw, b.yaw, e) + GV.yaw * an;
        const Fx = st.left + st.width / 2, Fy = kr ? (st.top + kr.top) / 2 : st.top + st.height / 2;   // Brennpunkt (absolut)
        if (GV.fz > 0) for (let n = 0; n < 2; n++) {   // Fassung in den Brennpunkt (zweimal: Perspektive)
          const h = ringPunkt(gx, gy, gr / (OUT * u), tiltR, yawR, 0, OUT + kopf() * 0.55, 0);
          gx += (Fx - h.x) * GV.fz * an; gy += (Fy - h.y) * GV.fz * an;
        }
        if (GV.fit > 0) {
          const frei = (kr ? kr.top : st.bottom) - st.top - 2 * rem;      // Platz zwischen Headline und Karte, oben und unten je 1rem Luft
          let hu = ringHuelle(gx, gy, gr / (OUT * u), tiltR, yawR);
          const breit = Math.min(st.width, host.clientWidth) - 4 * rem;   // waagerecht: links und rechts je 2rem Luft
          const passt = Math.min(frei / (hu.un - hu.o), breit / (hu.re - hu.l));
          // nah > 0: Detailaufnahme – füllt die Höhe zwischen Headline und Karte (ragt nicht in die Headline), die Breite zählt nicht:
          // der Ring läuft links und rechts über den Rand (nah ≥ 1 voll, darunter weich übergeblendet). Höchstens so groß, dass seine
          // vordere Schiene deutlich vor der Kamera bleibt (schmale Formate: hohe Bühne, flacher Ring) – sonst kippt die Perspektive
          // Die Hülle rechnet beide Kanten der Schiene voll mit – flach liegend ist der sichtbare Ring nur gut zwei Drittel so hoch (gemessen: 0,55–0,65) → × 1,45
          const z = lerp(Math.min(1, passt), frei / (hu.un - hu.o) * 1.45, clamp(GV.nah));
          if (z !== 1) {
            gr *= lerp(1, z, GV.fit * an);
            const grMax = 0.8 * cam.position.z * u;
            if (GV.nah > 0 && gr > grMax) gr = lerp(gr, grMax, clamp(GV.nah));
            hu = ringHuelle(gx, gy, gr / (OUT * u), tiltR, yawR);
          }
          // mittig in den Brennpunkt: mehrmals nachmessen – groß und flach verschiebt die Perspektive nahe und ferne Teile unterschiedlich weit
          for (let n = 0; n < 4; n++) {
            gy += (Fy - (hu.o + hu.un) / 2) * GV.fit * an;
            gx += (Fx - (hu.l + hu.re) / 2) * GV.fit * an;
            if (n < 3) hu = ringHuelle(gx, gy, gr / (OUT * u), tiltR, yawR);
          }
        }
      }
    }
    toWorld(gx, gy, _zw); ZS.px = { x: gx, y: gy, r: gr };
    { const cx = (gx - st.left).toFixed(0) + 'px', cy = (gy - st.top).toFixed(0) + 'px';   // Ringmitte auf der Bühne → Maß der Ringgröße
      if (Z.ziel._cx !== cx || Z.ziel._cy !== cy) { Z.ziel._cx = cx; Z.ziel._cy = cy; Z.ziel.style.setProperty('--ring-x', cx); Z.ziel.style.setProperty('--ring-y', cy); } }
    // Kennzahlen: vor dem Rollen verborgen, beim Rollen bis zur Ringmitte sichtbar, danach ganz
    // Freilegen: vor dem Ring verborgen · v0→v1: von oben bis zur Unterkante des Rings ({ y }) · roll0→roll: von links bis zur Ringmitte voll ({ x }) · danach ganz
    for (const g in FREI) if (ZS.frei[g] !== null) {
      // Notizen (mobil): Der Ring wartet am unteren Rand, die Notizen scrollen von unten in ihn hinein und erscheinen ab seiner Unterkante
      if (g === 'n') { ZS.frei.n = !K.some(q => q.notiz) || yE >= last.s ? null : { y: py + r }; continue; }
      if (!K.some(q => q.roll0 === g || q.v0 === g) && !(g === 'h' && kf)) { ZS.frei[g] = null; continue; }   // Gruppe ohne Weg (z. B. Statements am Desktop): sichtbar
      const v0 = K.find(q => q.v0 === g), v1 = K.find(q => q.v1 === g), r0 = K.find(q => q.roll0 === g), r1 = K.find(q => q.roll === g);
      if (g === 'h' && kf) ZS.frei[g] = FALL.t0 === null ? -1e5 : FALL.p < 1 ? { y: py + r } : null;   // Fall: Text erscheint bis zur Unterkante des Rings
      else if (v0 && v1) ZS.frei[g] = y < v0.s ? -1e5 : y < v1.s ? { y: py + r } : null;     // von oben bis zur Unterkante des Rings
      else ZS.frei[g] = !r0 || y < r0.s ? -1e5 : y >= r1.s ? null : { x: r0.fx !== undefined ? lerp(r0.fx, r1.fx, (y - r0.s) / (r1.s - r0.s)) : px + (g === 's' ? r : 0) };   // von links bis zur Ringmitte (Statements: bis zur Vorderkante des Rings)
    }
    { const b0 = K.find(q => q.bild0), b1 = K.find(q => q.bild1);   // Sarah & Sascha: erscheinen, während der Ring hinter ihnen ankommt
      ZS.bild = reduce || !b0 || !b1 ? null : yE >= b1.s ? null : clamp((yE - b0.s) / (b1.s - b0.s));
      ZS.vorText = !reduce && !!b1 && yE < b1.s; }                // bis der Ring hinter Sarah & Sascha ist, liegt er vor der Textspalte (geschlossen golden, Text bleibt lesbar)
    /* Collage (Desktop): Jede Notiz erscheint, wenn der Ring sie fast erreicht hat (65 % der Strecke dorthin); ihr Bild mit ihr (öffnet sich
       per CSS etwas verzögert). Liegt das Bild über der Notiz („2 Goldschmieden“), kommt der Ring zuerst daran vorbei: es erscheint schon
       nach 30 % der Strecke. Ohne Weg (keine Notiz im Weg, z. B. kein Freisteller): alles sichtbar. */
    if (ZS.coll) ZS.coll = COLL.els.map(el => {
      const j = K.findIndex(q => q.ci !== undefined && q.ci === el.dataset.rrI); if (j < 1) return true;
      const nEl = COLL.els.find(n => n.dataset.rrC === 'notiz' && n.dataset.rrI === el.dataset.rrI);
      const frueh = el.dataset.rrC === 'bild' && nEl && el.getBoundingClientRect().bottom <= nEl.getBoundingClientRect().top;
      return yE >= lerp(K[j - 1].s, K[j].s, frueh ? 0.3 : 0.65);
    });
    ZS.ziel = y >= last.s - vh * 0.2;
    // Maß der Ringgröße nur, solange der Ring angekommen ist und ruhig in der Ringgrößen-Pose steht (sonst blendet es aus)
    ZS.da = an > 0.98;                                       // angekommen → Headline und Garantie-Knöpfe erscheinen (GarantienRingSection)
    ZS.mass = !ANH.ziel && an > 0.995 && Math.abs(GV.yaw) < 0.02 && Math.abs(GV.tilt) < 0.02 && Math.abs(GV.k - GV_K) < 0.005 && Math.abs(GV.dx) < 0.01;
    // Ringgröße „atmet“: Steht der Ring im Maß, wird er langsam etwas größer und wieder kleiner (Größe anpassen) – Kreis und Linie
    // des Maßes gehen mit (--ring-atm). Setzt weich ein; bei „Bewegung reduzieren“ steht er still.
    { const now = performance.now();
      if (!ZS.mass || reduce) ATM.t0 = null; else if (ATM.t0 === null) ATM.t0 = now;
      const t = ATM.t0 === null ? 0 : (now - ATM.t0) / 1000;
      const w = Math.sin(t * TAU / ATM_P) * sstep(0, 1.2, t);
      ATM.k = 1 + ATM_A * w;
      const v = ATM.k.toFixed(4); if (Z.ziel._atm !== v) { Z.ziel._atm = v; Z.ziel.style.setProperty('--ring-atm', v); }
      // Durchmesser-Linie bewegt sich zusätzlich im Ring: voll lang, wenn der Ring am größten ist, bis zu 7 % kürzer, wenn er am kleinsten ist (nie über den Innenrand)
      const l = (1 - 0.035 * (1 - w)).toFixed(4); if (Z.ziel._lin !== l) { Z.ziel._lin = l; Z.ziel.style.setProperty('--ring-linie', l); } }
    ZS.px.r *= ATM.k;
    return Object.assign(o, { zwei: true, park, x: _zw.x, y: _zw.y, sc: gr * ATM.k / (OUT * u), yaw: lerp(a.yaw, b.yaw, e) + GV.yaw * an, tilt: GV.tilt * an, spin: lerp(a.spin, b.spin, e) + GV.spin * an, rest: 0,
      form: 1, pair: 0, s2: 0, p01: 0, p12: 0, sB: 0, sC: 0, zw: 1, zv: ZF.von, zn: ZF.nach, zt: ZF.t, track: 2, station: -1, exit: 0 });
  }
  // Ring ↔ Anhänger tauschen (ziel: Anhänger zeigen?). Nicht im Bild oder „Bewegung reduzieren“: sofort
  function anhaenger(ziel, sofort) {
    if (ANH.ziel === ziel && !anhTw) return;
    ANH.ziel = ziel; if (anhTw) { anhTw.kill(); anhTw = null; } zweiLayout();
    if (sofort || reduce || !lastTg || !lastTg.zwei) { ANH.k = ziel ? 1 : 0; dirty = true; return; }
    anhTw = gsap.to(ANH, { k: ziel ? 1 : 0, duration: 0.9, ease: 'none', onUpdate: () => { dirty = true; }, onComplete: () => { anhTw = null; } });
  }
  function lieblingsring(id) {
    if (id === 'anhaenger') { ANH.wahl = true; anhaenger(gvId !== 'groesse'); return; }
    ANH.wahl = false;
    const to = ZI.indexOf(id); if (to < 0) return;
    if (ANH.ziel || anhTw) {                                // vom Anhänger zurück: gleich in der neuen Ringform, die dann aufspringt
      if (modTw) modTw.kill(); ZF.von = ZF.nach = to; ZF.t = 1; anhaenger(false); return;
    }
    if (to === ZF.nach && ZF.t >= 1) return;
    if (modTw) modTw.kill();
    ZF.von = ZF.nach; ZF.nach = to; ZF.t = 0; zweiLayout();   // Größe auf der Garantie-Bühne hängt an der Form (Fassung)
    // Nicht im Bild oder „Bewegung reduzieren“: gleich in der neuen Form
    if (reduce || !lastTg || !lastTg.zwei) { ZF.von = to; ZF.t = 1; dirty = true; return; }
    modTw = gsap.to(ZF, { t: 1, duration: 1.5, ease: 'power1.inOut', onUpdate: () => { dirty = true; }, onComplete: () => { ZF.von = ZF.nach; } });
  }

  /* Auftritt aus der Lieblingsstück-Wahl (LieblingsstueckSection, Event „rr-auftritt“): Das Icon wird zum 3D-Ring bzw. -Anhänger – gleiche Stelle,
     gleiche Größe, Fassung oben –, wird kurz groß (dreht sich einmal um die Hochachse), rollt nach links an den Rand und geht dann in den
     zweiten Auftritt über (wartet links unter der Wahl bzw. dort, wo er gerade ist). Zeitgesteuert, nicht am Scroll. Der Anhänger rollt dabei
     wie eine Münze. „Bewegung reduzieren“: kein Auftritt. */
  const AUF = { an: false, lauf: false, t0: null, el: null, id: null, roll: null };
  const AUF_T = [450, 750, 1850, 2500];   // groß werden · kurz halten · rollen · übergeben (ms ab Klick)
  const AUF_ICON = { ehering: [17, 10.5], steine: [18, 10], verlobung: [20, 9], kordel: [20, 9.3], memoire: [19, 9.6], anhaenger: [20, 9] };   // Mitte (y) + Außenradius im 32er-Raster von UiRingIcon
  const wrapPi = a => a - Math.round(a / TAU) * TAU;
  function iconOp(v) { if (AUF.el && AUF.el._o !== v) { AUF.el._o = v; AUF.el.style.opacity = v; } }
  function auftritt(d) {
    const anh = d && d.id === 'anhaenger', to = ZI.indexOf(d && d.id);
    if (reduce || (to < 0 && !anh) || !d.icon || !Z.stmt || !zLay) return;
    if (modTw) modTw.kill();
    if (!anh) { ZF.von = ZF.nach = to; ZF.t = 1; }        // gleich in der neuen Form – das Icon wird zu genau diesem Stück
    ANH.wahl = anh; anhaenger(anh, true);
    iconOp('');
    Object.assign(AUF, { an: true, lauf: true, t0: performance.now(), el: d.icon, id: d.id, roll: null });
    dirty = true;
  }
  function auftrittPose(live, o) {
    if (!AUF.lauf) { iconOp(''); return live; }
    const t = performance.now() - AUF.t0, [T1, T2, T3, T4] = AUF_T;
    if (t >= T4 || !AUF.el.isConnected) { AUF.lauf = false; AUF.t0 = null; iconOp(''); return live; }
    const rem = remPx(), u = ppu(), W = host.clientWidth, b = AUF.el.getBoundingClientRect(), [icy, ira] = AUF_ICON[AUF.id];
    const c0x = b.left + b.width / 2, c0y = b.top + b.height * icy / 32, r0 = b.width * ira / 32;
    const r1 = Math.max(r0 * 1.6, Math.min(W * 0.2, 5.5 * rem));        // kurz groß
    const cy1 = c0y - (r1 - r0) * 0.35, ground = cy1 + r1;               // wächst etwas nach oben, rollt dann auf seiner Unterkante
    const L = ZS.px;                                                     // Ziel: wo der Ring im zweiten Auftritt gerade ist
    const r2 = L ? L.r : zLay.rM, xEnd = L ? L.x : (Z.kopf ? Z.kopf.getBoundingClientRect().left : rem * 1.25) + r2;
    const rollA = (c0x - xEnd) / ((r1 + r2) / 2);                         // Abrollen ohne Rutschen (nach links: Drehung positiv)
    const sEnd = live ? live.spin : Z_TOP + rollA, slip = wrapPi(sEnd - (Z_TOP + rollA));   // Rest, damit er in der Lage des Ziels ankommt (unsichtbar wenig)
    let x, yy, r, yaw, spin;
    if (t < T1) { const k = t / T1, e = 1 - Math.pow(1 - k, 3), g = 1 + 2.2 * Math.pow(1 - k, 2) * k;   // leicht über das Ziel hinaus (Federn)
      r = r0 + (r1 - r0) * Math.min(g * e, 1.12); x = c0x; yy = lerp(c0y, cy1, e); yaw = -TAU * e; spin = Z_TOP; }
    else if (t < T2) { r = r1; x = c0x; yy = cy1; yaw = 0; spin = Z_TOP; }
    else { const k = clamp((t - T2) / (T3 - T2)), e = k * k * (3 - 2 * k);
      r = lerp(r1, r2, e); x = lerp(c0x, xEnd, e); yy = ground - r; yaw = 0; spin = Z_TOP + rollA * e + slip * e; }
    // Icon: verschwindet, sobald der Ring darauf steht, und kommt zurück, wenn er losrollt
    iconOp(t < 120 ? (1 - t / 120).toFixed(2) : t < T2 ? '0' : t < T2 + 500 ? ((t - T2) / 500).toFixed(2) : '');
    if (t >= T3 && L && live) {                                          // übergeben: weich in die Pose des zweiten Auftritts
      const k = clamp((t - T3) / (T4 - T3)), e = k * k * (3 - 2 * k);
      x = lerp(x, L.x, e); yy = lerp(yy, L.y, e); r = lerp(r, L.r, e);
      yaw = lerp(yaw, wrapPi(live.yaw), e); spin = lerp(spin, spin + wrapPi(live.spin - spin), e);
    }
    toWorld(x, yy, _zw);
    const base = live || { form: 1, pair: 0, s2: 0, p01: 0, p12: 0, sB: 0, sC: 0, zw: 1, zv: ZF.von, zn: ZF.nach, zt: ZF.t, track: 2, station: -1, exit: 0, rest: 0 };
    return Object.assign(o, base, { zwei: true, auf: true, x: _zw.x, y: _zw.y, sc: r / (OUT * u), yaw, tilt: 0, spin });
  }

  /* Garantie-Ansicht wählen (null = Übersicht): Der Ring fährt weich in die neue Pose; in der Oberflächen-Ansicht dreht er sich dabei
     langsamer weiter, damit das Licht über die Schiene läuft. „Bewegung reduzieren“: sofort in der Pose. */
  function garantie(id) {
    gvId = id || null;
    if (ANH.wahl) anhaenger(id !== 'groesse');   // Ringgröße: Ring statt Anhänger (vor kopf() unten – die Pose hängt an der Form)
    const to = { ...(GV_POSE[id] || GV_POSE.null) };
    if (id === 'groesse') to.dy = -kopf() / 2 / OUT;   // Ringmitte (nicht Ring samt Fassung) in den Brennpunkt
    if (id === 'groesse' && host.clientWidth < 64 * remPx()) to.auf = 1;   // mobil: Ring über die Karte (Brennpunkt zwischen Bühnen-Oberkante und Karte), sonst deckt er den Text zu
    if (gvTw) gvTw.kill();
    if (reduce) { Object.assign(GV, to); dirty = true; return; }
    const { spin, ...rest } = to;
    gvTw = gsap.timeline({ onUpdate: () => { dirty = true; } })
      .to(GV, { ...rest, duration: 1.3, ease: 'power3.inOut' }, 0)
      .to(GV, { spin, duration: id === 'oberflaeche' ? 3.2 : 1.3, ease: id === 'oberflaeche' ? 'power2.inOut' : 'power3.inOut' }, 0);
  }

  on(root, 'rr-auftritt', e => auftritt(e.detail));
  function buildAll() { writers.forEach(buildWriter); }
  /* Schreib-Effekt für das Mauve-Wort: Kontur zeichnet sich, Füllung folgt, Federspitze läuft mit */
  const SVGNS = 'http://www.w3.org/2000/svg';
  const writers = calmPins.map(w => {
    if (w.classList.contains('claim')) return null;          // Typo-Satz: „schmieden“ baut sich wie der übrige Text auf (kein Schreib-Effekt)
    const em = w.querySelector('h1 em, h2 em'); if (!em) return null;
    const word = em.textContent;
    em.textContent = '';
    const sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = word; em.appendChild(sr);
    const svg = document.createElementNS(SVGNS, 'svg'); svg.setAttribute('aria-hidden', 'true'); svg.classList.add('rr-write');
    em.appendChild(svg);
    return { em, svg, word, p: -1 };
  });
  /* „Was bleibt, schmieden wir.“ + Absatz erscheinen gemeinsam: jeder Buchstabe baut sich aus Pixelblöcken auf (GSAP steuert die Masken).
     „schmieden“ schreibt sich, sobald alles steht. Scrollt man zurück, setzt sich alles zurück. */
  const claimH = calmPins[0].querySelector('h2'), claimP = calmPins[0].querySelector('.txt--claim p'), pixEls = [];
  function splitPix(root, sets) {                           // Text → Wörter (kein Umbruch im Wort) → Buchstaben mit eigener Maske
    [...root.childNodes].forEach(nd => {
      if (nd.nodeType === 3) {
        const frag = document.createDocumentFragment();
        nd.textContent.split(/(\s+)/).forEach(w => {
          if (!w) return; if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
          const ws = document.createElement('span'); ws.className = 'pw';
          [...w].forEach(ch => { const c = document.createElement('span'); c.className = 'pc'; c.textContent = ch; c._set = sets[(Math.random() * sets.length) | 0]; ws.appendChild(c); pixEls.push(c); });
          frag.appendChild(ws);
        });
        root.replaceChild(frag, nd);
      } else if (nd.nodeName === 'EM') splitPix(nd, sets);   // Betonung: gleiche Buchstaben-Animation, bleibt gold + kursiv (CSS)
    });
  }
  /* Screenreader: zerlegte Buchstaben-Spans werden je nach Reader einzeln vorgelesen („W a s …“). Darum liest er eine unzerlegte
     Textkopie (sr-only), die animierte Fassung ist aria-hidden. */
  function srCopy(el) {
    const sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = el.textContent.replace(/\s+/g, ' ').trim();
    const vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true');
    while (el.firstChild) vis.appendChild(el.firstChild);
    el.append(sr, vis); return vis;
  }
  const claimLinks = calmPins[0].querySelector('.claim__links');
  if (claimH && !reduce) {
    splitPix(srCopy(claimH), [0]); if (claimP) splitPix(srCopy(claimP), [0]);
    gsap.set(pixEls, { opacity: 0 }); emit = 0;   // Blattgold erscheint erst nach dem Text (Scroll-Zeitachse unten)
  }
  const kick = 0, pull = 0;
  /* Scroll-Intro (GSAP, gescrubbt): Sobald der Werktisch sichtbar wird, schweben Goldfunken über die ganze Section und werden
     wie von einem Magneten in die Buchstaben gezogen. Jeder Buchstabe glimmt dort golden auf, wo sie ankommen, und kühlt ab.
     Danach schießt das Blattgold aus dem fertigen Text in die Section. Alles hängt am Scroll – rückwärts läuft es zurück. */
  const claimSec = calmPins[0].querySelector('.rr__sec');
  const SPK = [];                                           // je Funke: Buchstabe, Start (Anteil der Section), Ziel (Anteil im Buchstaben), Zeitpunkte
  const spMat = new THREE.PointsMaterial({ size: 0.3, map: dust.material.map, vertexColors: true, transparent: true, depthWrite: false });
  let spGeo = null, sparks = null, spPos = null, spCol = null;
  const T_TXT = 1, T_END = 1.4;                             // Zeitachse: 0–1 Text, 1–1.4 Blattgold
  const scrub = gsap.timeline({ paused: true }), EM = { v: 0 };
  if (pixEls.length) {
    const n = pixEls.length, hIdx = pixEls.filter(e => e.closest('h2')), pIdx = pixEls.filter(e => !e.closest('h2'));
    pixEls.forEach((el, i) => {
      const em = el.nodeName === 'EM', inH = !!el.closest('h2'), ih = hIdx.indexOf(el), ip = pIdx.indexOf(el);
      const at = (inH ? 0.12 + 0.43 * ih / Math.max(1, hIdx.length) : 0.55 + 0.3 * ip / Math.max(1, pIdx.length)) + Math.random() * 0.04, k = em ? 46 : (el.closest('h2') ? 11 : 3);   // erst die Headline, dann der Absatz
      el._at = at;
      for (let j = 0; j < k; j++) SPK.push({ el, sx: Math.random(), sy: Math.random(), tx: em ? Math.random() : 0.2 + Math.random() * 0.6, ty: 0.3 + Math.random() * 0.55,
        t0: Math.random() * 0.08, t1: at + 0.06 + Math.random() * 0.05, bend: (Math.random() - 0.5) * 0.25, ph: Math.random() * TAU, fr: 0.6 + Math.random() * 1.4 });
      scrub.fromTo(el, { opacity: 0, filter: 'blur(6px)', '--hot': 1 }, { opacity: 1, filter: 'blur(0px)', duration: 0.1, ease: 'power2.out' }, at + 0.06)
           .to(el, { '--hot': 0, duration: 0.16, ease: 'power1.in' }, at + 0.16);        // glüht golden auf und kühlt zur Schriftfarbe ab
    });
    // Links unter dem Absatz: blenden ein, sobald der Text steht
    if (claimLinks) scrub.fromTo(claimLinks, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.1, ease: 'power2.out' }, 0.95);
    scrub.to(EM, { v: 1, duration: T_END - T_TXT, ease: 'none', onUpdate: () => { emit = EM.v; } }, T_TXT);
    scrub.set({}, {}, T_END);
    const N = SPK.length; spPos = new Float32Array(N * 3); spCol = new Float32Array(N * 4);
    spGeo = new THREE.BufferGeometry(); spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3).setUsage(THREE.DynamicDrawUsage)); spGeo.setAttribute('color', new THREE.BufferAttribute(spCol, 4).setUsage(THREE.DynamicDrawUsage));
    sparks = new THREE.Points(spGeo, spMat); sparks.frustumCulled = false; sparks.visible = false; scene.add(sparks);
  }
  function toWorld(px, py, out) {                           // Bildschirmpunkt → Ebene z = 0 der Szene
    const hr = host.getBoundingClientRect();
    out.set((px - hr.left) / hr.width * 2 - 1, -((py - hr.top) / hr.height * 2 - 1), 0.5).unproject(cam).sub(cam.position).normalize();
    return out.multiplyScalar(-cam.position.z / out.z).add(cam.position);
  }
  let scrubT = -1;
  function stepIntro(y) {                                   // Scroll → Zeitachse; Funken folgen ihr
    if (!pixEls.length) return false;
    const cl = G.claim, vh = viewH(), len = Math.max(1, cl.end - cl.top);
    const A = cl.top - vh * 0.75, B = cl.top + len * 0.2, C = cl.top + len * 0.36;   // Text entsteht beim Hereinscrollen bis kurz nach dem Andocken, dann Blattgold
    const T = reduce ? T_END : y < B ? seg(y, A, B) * T_TXT : T_TXT + seg(y, B, C) * (T_END - T_TXT);
    if (Math.abs(T - scrubT) > 1e-4) { scrub.time(T); scrubT = T; }
    { const r = claimH.getBoundingClientRect(), r2 = claimP ? claimP.getBoundingClientRect() : r;   // Startfeld für das Blattgold = Textfeld
      const a = toWorld(r.left, r.top, _v2), ax = a.x, ay = a.y, b = toWorld(Math.max(r.right, r2.right), r2.bottom, _v2);
      Object.assign(EB, { x0: ax, x1: b.x, y0: b.y, y1: ay }); }
    const live = !reduce && T > 0 && T < T_TXT + 0.05;
    sparks.visible = live; if (!live) return false;
    const sr = claimSec.getBoundingClientRect(), now = performance.now() / 1000, rects = new Map();
    for (let i = 0; i < SPK.length; i++) {
      const p = SPK[i]; let r = rects.get(p.el); if (!r) { r = p.el.getBoundingClientRect(); rects.set(p.el, r); }
      const u = clamp((T - p.t0) / (p.t1 - p.t0)), m = u * u * u;          // magnetisch: zuerst zögernd, dann immer schneller
      const wob = (1 - u) * 14;
      const x0 = sr.left + p.sx * sr.width + Math.sin(now * p.fr + p.ph) * wob, y0 = sr.top + p.sy * sr.height + Math.cos(now * p.fr * 0.8 + p.ph) * wob;
      const x1 = r.left + p.tx * r.width, y1 = r.top + p.ty * r.height;
      const bx = -(y1 - y0) * p.bend * Math.sin(Math.PI * m), by = (x1 - x0) * p.bend * Math.sin(Math.PI * m);
      toWorld(x0 + (x1 - x0) * m + bx, y0 + (y1 - y0) * m + by, _v2);
      spPos[i * 3] = _v2.x; spPos[i * 3 + 1] = _v2.y; spPos[i * 3 + 2] = (1 - m) * 0.6 * Math.sin(p.ph);
      const fadeIn = clamp((T - p.t0) / 0.05), burn = 1 - clamp((T - p.t1) / 0.05);
      spCol[i * 4] = 1; spCol[i * 4 + 1] = 0.86; spCol[i * 4 + 2] = 0.5; spCol[i * 4 + 3] = fadeIn * burn * (0.6 + 0.4 * m) * (0.75 + 0.25 * Math.sin(now * 9 + p.ph));
    }
    spGeo.attributes.position.needsUpdate = true; spGeo.attributes.color.needsUpdate = true; dirty = true;
    return true;
  }
  let uid = 0;
  function buildWriter(wr) {
    if (!wr) return;
    const cs = getComputedStyle(wr.em), fs = parseFloat(cs.fontSize);
    const m = document.createElement('canvas').getContext('2d');
    m.font = `${cs.fontStyle} ${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
    const w = Math.ceil(m.measureText(wr.word).width + fs * 0.18), h = Math.ceil(fs * 1.3), base = fs * 0.98, id = 'rrw' + (uid++);
    const font = `font-family:${cs.fontFamily.replace(/"/g, "'")};font-style:${cs.fontStyle};font-weight:${cs.fontWeight};font-size:${fs}px`;
    wr.svg.setAttribute('width', w); wr.svg.setAttribute('height', h); wr.svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    wr.svg.style.verticalAlign = (-(h - base) / fs).toFixed(3) + 'em';
    wr.svg.innerHTML = `<defs><clipPath id="${id}a"><rect y="0" height="${h}" width="0"/></clipPath><clipPath id="${id}b"><rect y="0" height="${h}" width="0"/></clipPath></defs>
      <text x="1" y="${base}" style="${font}" class="rr-write__ghost">${wr.word.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>
      <text x="1" y="${base}" style="${font}" class="rr-write__out" clip-path="url(#${id}a)">${wr.word.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>
      <text x="1" y="${base}" style="${font}" class="rr-write__fill" clip-path="url(#${id}b)">${wr.word.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>
      <circle class="rr-write__nib" r="${Math.max(2.5, fs * 0.05)}" cx="0" cy="${base - fs * 0.3}"/>`;
    wr.W = w; wr.fs = fs; wr.base = base;
    wr.ra = wr.svg.querySelector(`#${id}a rect`); wr.rb = wr.svg.querySelector(`#${id}b rect`);
    wr.out = wr.svg.querySelector('.rr-write__out'); wr.nib = wr.svg.querySelector('.rr-write__nib');
    wr.p = -1;
  }
  function setWrite(wr, p) {
    if (!wr || !wr.W || Math.abs(p - wr.p) < 0.002) return; wr.p = p;
    const x = p * wr.W, f = clamp((p - 0.1) / 0.9) * wr.W;
    wr.ra.setAttribute('width', x + 1); wr.rb.setAttribute('width', f);
    wr.out.style.strokeDashoffset = String(600 * (1 - p));
    wr.nib.setAttribute('cx', x); wr.nib.setAttribute('cy', wr.base - wr.fs * (0.32 + 0.18 * Math.sin(p * 28)));
    wr.nib.style.opacity = p > 0.01 && p < 0.99 ? 1 : 0;
  }

  // Desktop: Ringe stehen mittig im freien Bereich rechts vom Text (mind. 5rem Abstand) – Kamera fährt zurück, wenn der Platz knapp wird
  const LAY = { left: 1, y: null, sc: 1 };    // y: Ringmitte mobil (Welt), für alle Stationen gleich; sc: Ringgröße im Sortiment mobil (< 1 nur auf niedrigen Displays)
  function layout() {
    const W = host.clientWidth, H = host.clientHeight, t = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    let d = 9;
    if (!narrow()) {
      const txt = hsEl.querySelector('.hs__panel .txt'), rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const R = txt ? W - txt.offsetLeft : W - 3 * rem;         // rechte Rahmenkante (Rahmen ist symmetrisch: rechts so viel Rand wie links vom Text)
      const A0 = (txt ? txt.offsetLeft + txt.offsetWidth : W * 0.45) + 5 * rem, avail = Math.max(160, R - A0);
      d = Math.max(9.4, 3.0 * H / (t * avail));                 // Breite des Ensembles (zwei Solitäre) ≈ 3 Einheiten
      const toWorldX = px => (px - W / 2) * (t * d) / H;
      const A = A0 + Math.max(0, (avail - 3.0 * H / (t * d)) / 2);   // übriger Platz halb links, halb rechts → Ringe mittig im freien Bereich
      LAY.left = toWorldX(A);                                   // linke Kante der Ringe in Weltkoordinaten
      LAY.pend = toWorldX(A0 + avail / 2);                      // Anhänger (Unikate) hängt mittig im freien Bereich rechts vom Text
      LAY.A = A; LAY.rem = rem;
    }
    LAY.d = d;
    cam.position.set(0, 0.55 * d / 9, d); cam.lookAt(0, -0.05 * d / 9, 0);
    // Materialwahl: unter den Ringen, bündig mit ihrer linken Kante (Desktop) bzw. mit dem Text (mobil)
    const mEl = root.querySelector('.metal');
    if (mEl) {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16, nar = narrow();
      cam.updateMatrixWorld(); const v = new THREE.Vector3(nar ? 0 : LAY.left, (nar ? 0.9 : 0) - 1.25, 0).project(cam), bot = (1 - v.y) / 2 * H;
      mEl.style.left = nar ? '' : (LAY.A - 0.75 * rem) + 'px'; mEl.style.top = nar ? '' : (bot + 1.25 * rem) + 'px';   // mobil: steht im Fluss der Spalte (CSS)
    }
    if (narrow()) mobileStack(H); else { LAY.y = null; LAY.formY = null; LAY.sc = 1; }
    pendSpace(H);
    zweiLayout();
    dirty = true;
  }
  /* Mobil „Unikate“: Text steht 3rem unter dem Anhänger statt unten im Bild. Unterkante der Scheibe (Mitte pendTarget-y 1.35 + DY -0.06, Radius 0.46)
     auf den Bildschirm projizieren – die Section steht dann genau im Bild, Canvas und Section sind oben bündig. Mit .pend-oben wird die
     Section so hoch wie Anhänger + Text (UnikateSection). Desktop: CSS-Variable weg → volle Höhe, Text wie gehabt mittig. */
  function pendSpace(H) {
    const sec = root.querySelector('#unikate .rr__sec'); if (!sec) return;
    if (!narrow()) { sec.style.removeProperty('--pend-pt'); sec.classList.remove('pend-oben'); return; }
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16, txt = sec.querySelector('.txt');
    cam.updateMatrixWorld(); const v = new THREE.Vector3(0, 1.35 - 0.06 - 0.46, 0).project(cam), bot = (1 - v.y) / 2 * H;
    const txtPad = txt ? parseFloat(getComputedStyle(txt).paddingTop) || 0 : 0;   // Textfläche hat mobil eigenen Innenabstand → 3rem bis zur Eyebrow
    sec.style.setProperty('--pend-pt', Math.max(0, bot + 3 * rem - txtPad) + 'px');
    sec.classList.add('pend-oben');   // erst jetzt: Section auf Inhaltshöhe (UnikateSection)
  }
  /* Mobil: Das Layout macht CSS (SortimentSection) – Ringfläche, Material-Switch und Text stehen als Spalte mittig im sicher sichtbaren Bereich.
     Hier nur: Kopfzeilenhöhe und Ringhöhe an CSS geben, dann den Ring auf die Mitte der Ringfläche stellen.
     Ein Maß für alle Stationen (die höchsten Ringe) – Ringe, Switch, Zieh-Hinweis und Label stehen überall gleich. */
  function mobileStack(H) {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const st = hsEl.querySelector('.hs__sticky'), slot = hsEl.querySelector('.hs__ring'), flaeche = hsEl.querySelector('.hs__ring-flaeche');
    const headB = root.querySelector('.top')?.getBoundingClientRect().bottom || 0;
    cam.updateMatrixWorld();
    const sy = wy => (1 - new THREE.Vector3(0, wy, 0).project(cam).y) / 2 * H;   // Welt-y → Bildschirm-y
    const unit = sy(0) - sy(1), ringH = 2 * OUT * unit;                          // Höhe der höchsten Ringe (Außenmaß)
    hsEl.style.setProperty('--hs-kopf', headB.toFixed(1) + 'px');
    hsEl.style.setProperty('--hs-ring', ringH.toFixed(1) + 'px');
    // offsetTop bezieht sich auf .hs__sticky – die steht im Pin oben bündig, wie das Canvas
    const fH = flaeche.offsetHeight; LAY.sc = Math.min(1, fH / ringH);         // Fläche geschrumpft (wenig Platz) → Ring entsprechend kleiner
    LAY.y = (sy(0) - (flaeche.offsetTop + fH / 2)) / unit;
    LAY.hintTop = slot.offsetTop;                                                 // Zieh-Hinweis: oben in der Ringfläche (pt dort reserviert)
    const sichtbar = st.clientHeight - parseFloat(getComputedStyle(st).paddingBottom) + rem;   // Unterkante des sicher sichtbaren Bereichs (100svh)
    LAY.formY = (sy(0) - (headB + sichtbar) / 2) / unit;   // Typo-Satz: Ring entsteht mittig im sichtbaren Bereich (unter der Kopfzeile, über der Browserleiste)
  }
  let lastW = 0, lastH = 0;
  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (w === lastW && Math.abs(h - lastH) < 120) return; lastW = w; lastH = h;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < 720 ? 40 : 26; cam.updateProjectionMatrix(); if (G.hs) layout();
  }
  on(window, 'resize', () => { resize(); measure(); buildAll(); dirty = true; }); resize();

  // Tastatur: Fokus auf einem Link einer Station → zur Station scrollen statt seitlich zu verrutschen
  hsEl.querySelectorAll('.hs__panel').forEach((p, i) => p.addEventListener('focusin', () => {
    hsEl.querySelector('.hs__sticky').scrollLeft = 0;
    const yy = G.hs.top + (G.hs.end - G.hs.top) * ((i + 0.6) / 3);
    (scEl || window).scrollTo({ top: yy, behavior: reduce ? 'auto' : 'smooth' });
  }));

  // Tastatur/Screenreader: Fokus auf einem Link im Typo-Satz → dorthin scrollen, wo Text und Links voll stehen
  // (noch nicht aufgebaut oder schon zurückgetreten → sonst wäre der fokussierte Link unsichtbar, WCAG 2.4.11)
  if (claimLinks) claimLinks.addEventListener('focusin', () => requestAnimationFrame(() => {
    const cl = G.claim, len = Math.max(1, cl.end - cl.top), pin = (scrollPos() - cl.top) / len;
    if (pin >= 0.24 && pin <= 0.34) return;                 // steht schon fertig da (Links ab 0.22, Satz tritt ab 0.38 zurück)
    (scEl || window).scrollTo({ top: cl.top + len * 0.3, behavior: reduce ? 'auto' : 'smooth' });
  }));

  // Materialwahl: Gelbgold, Roségold, Weißgold, Platin
  const METALS = { gelb: ['#e2c592', 0.07, 'Gelbgold'], rose: ['#efc6b2', 0.07, 'Roségold'], weiss: ['#e4e2dc', 0.06, 'Weißgold'], platin: ['#c9cbcc', 0.1, 'Platin'] };
  const mBtns = [...root.querySelectorAll('[data-m]')], mName = root.querySelector('.metal__name');
  const setMetal = k => {
    const [c, r, n] = METALS[k]; metalMats.forEach(m => { m.color.set(c); m.roughness = r + (m.userData.rough || 0); });
    mBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === k))); if (mName) mName.textContent = n; dirty = true;
  };
  mBtns.forEach(b => b.addEventListener('click', () => setMetal(b.dataset.m)));
  const metalEl = root.querySelector('.metal'); let metalOn = null;
  const panelTxt = [...hsEl.querySelectorAll('.hs__panel .txt')];
  /* ---------- Drehen per Ziehen (Maus, Stift, Finger) ---------- */
  let lastF = 0, uY = 0, uT = 0, uVY = 0, uVT = 0, pY = 0, pT = 0, pVY = 0, pVT = 0;
  const drag = { on: false, who: '', x: 0, y: 0, t: 0, touch: false };
  const EXT = [[-0.78, 1.85], [-0.66, 2.4], [-0.68, 0.98]];      // linke/rechte Ausdehnung je Station (Welt, relativ zur Ringmitte)
  const HINT_X = 1.42;                                     // mobil: rechte Kante des breitesten Ensembles (zwei Solitäre), Welt
  const dragHint = root.querySelector('.rr-drag'); let hintShown = false, hintDone = false;
  function hitBox() {                                       // Bildschirmrechteck des drehbaren Objekts – oder null
    const hr = host.getBoundingClientRect(), tg = lastTg;
    const toPx = (x, y) => { _v.set(x, y, 0).project(cam); return [hr.left + (_v.x + 1) / 2 * hr.width, hr.top + (1 - _v.y) / 2 * hr.height]; };
    // Garantien (zweiter Auftritt): Ring (bzw. Anhänger) ist angekommen → Quadrat um die Ringmitte, auf die Bühne begrenzt
    // (in der Oberflächen-Nahansicht ist der Ring größer als der Bildschirm). Die Karte mit dem Versprechen bleibt Text, kein Griff. Hinweis „zum Drehen ziehen“ steht rechts oben am Ring.
    if (tg && tg.zwei) {
      const p = ZS.px; if (!ZS.da || !p || !Z.ziel) return null;
      const st = Z.ziel.getBoundingClientRect(), r = p.r * 1.15;
      const b = { who: 'r', zwei: true, x0: Math.max(st.left, p.x - r), y0: Math.max(st.top, p.y - r), x1: Math.min(st.right, p.x + r), y1: Math.min(st.bottom, p.y + r) };
      return b.x1 > b.x0 && b.y1 > b.y0 ? b : null;
    }
    if (!tg || tg.station < 0 || tg.exit > 0.05 || Math.abs(cur.yaw - YAW) > 0.12) return null;
    const e = EXT[tg.station], k = cur.sc, [x0, y0] = toPx(cur.x + e[0] * k, cur.y + 1.3 * k), [x1, y1] = toPx(cur.x + e[1] * k, cur.y - 1.3 * k);
    return { who: 'r', x0, y0, x1, y1 };
  }
  const inBox = (b, x, y) => b && x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1;
  const ptrMove = (x, y) => { toWorld(x, y, _v2); PTR.x = _v2.x; PTR.y = _v2.y; PTR.on = true; };
  on(window, 'pointermove', ev => ptrMove(ev.clientX, ev.clientY), { passive: true });
  on(window, 'touchmove', ev => { const t = ev.touches[0]; if (t) ptrMove(t.clientX, t.clientY); }, { passive: true });
  on(window, 'touchstart', ev => { const t = ev.touches[0]; if (t) ptrMove(t.clientX, t.clientY); }, { passive: true });
  ['touchend', 'touchcancel', 'pointerleave', 'blur'].forEach(e => on(window, e, () => { PTR.on = false; }, { passive: true }));
  on(document, 'mouseleave', () => { PTR.on = false; });
  on(window, 'pointerdown', ev => {
    if (reduce || ev.button > 0 || ev.target.closest('a,button,input,label,[data-rr="karte"]')) return;
    const b = hitBox(); if (!inBox(b, ev.clientX, ev.clientY)) return;
    Object.assign(drag, { on: true, who: b.who, x: ev.clientX, y: ev.clientY, t: performance.now(), touch: ev.pointerType === 'touch',
      sx: ev.clientX, sy: ev.clientY, t0: performance.now(), cx: (b.x0 + b.x1) / 2 });
    dreh.u = dreh.p = null;                                  // Greifen stoppt eine laufende Runde
    if (!drag.touch) ev.preventDefault();
    document.documentElement.classList.add('rr-grabbing');
  });
  on(window, 'pointermove', ev => {
    if (!drag.on) {                                          // Hand-Cursor über dem Ring
      if (ev.pointerType === 'mouse') document.documentElement.classList.toggle('rr-grab', inBox(hitBox(), ev.clientX, ev.clientY) && !ev.target.closest('a,button,[data-rr="karte"]'));
      return;
    }
    const dx = ev.clientX - drag.x, dy = drag.touch ? 0 : ev.clientY - drag.y, now = performance.now(), dt = Math.max(8, now - drag.t);
    drag.x = ev.clientX; drag.y = ev.clientY; drag.t = now;
    if (drag.who === 'p') { pY += dx * 0.012; pT = Math.max(-0.6, Math.min(0.6, pT + dy * 0.008)); pVY = dx * 0.012 * 16 / dt; pVT = 0; }
    else { uY += dx * 0.012; uT = Math.max(-0.7, Math.min(0.7, uT + dy * 0.008)); uVY = dx * 0.012 * 16 / dt; uVT = 0; }
    dirty = true;
  });
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));   // kürzester Weg zurück in die Produktpose
  /* Drehen ohne Ziehen (WCAG 2.5.7): Klick/Tippen auf den Ring dreht ihn einmal ganz herum – sanft an- und auslaufend, er endet
     wieder in der Produktpose (kein Zurückfedern). Klick rechts der Ringmitte dreht nach rechts, links nach links; jeder weitere Klick
     hängt eine Runde an. Tastatur: Buttons [data-dreh] (nur bei Fokus sichtbar). */
  const DREH_MS = 1600, dreh = { u: null, p: null };
  const anstossen = (dir, who = 'u') => {
    const v = who === 'p' ? pY : uY, d = dreh[who];
    dreh[who] = { a: v, b: (d ? d.b : 0) + TAU * dir, t0: performance.now() };
    if (who === 'p') pVY = 0; else uVY = 0;
    dirty = true;
  };
  const drehen = (who, now) => {                             // läuft gerade eine Runde? → Winkel setzen, sonst false (Feder übernimmt)
    const d = dreh[who]; if (!d) return false;
    const t = Math.min(1, (now - d.t0) / DREH_MS), v = d.a + (d.b - d.a) * (0.5 - 0.5 * Math.cos(Math.PI * t));
    if (t >= 1) dreh[who] = null;
    if (who === 'p') { pY = t >= 1 ? wrap(v) : v; pVY = 0; } else { uY = t >= 1 ? wrap(v) : v; uVY = 0; }
    return true;
  };
  const endDrag = ev => {
    if (!drag.on) return; drag.on = false; uY = wrap(uY); pY = wrap(pY); document.documentElement.classList.remove('rr-grabbing');
    if (ev?.type === 'pointerup' && Math.hypot(ev.clientX - drag.sx, ev.clientY - drag.sy) < 8 && performance.now() - drag.t0 < 500) anstossen(ev.clientX >= drag.cx ? 1 : -1, drag.who === 'p' ? 'p' : 'u');
  };
  on(window, 'pointerup', endDrag); on(window, 'pointercancel', endDrag);
  root.querySelectorAll('[data-dreh]').forEach(b => b.addEventListener('click', () => anstossen(+b.dataset.dreh)));
  let lastTg = null;
  let stoneKey = '';
  const cur = { x: -9, y: 0, yaw: 0, tilt: 0, spin: 0, rest: 0, sc: 1 };
  const RK_KEYS = ['x', 'y', 'yaw', 'tilt', 'spin', 'rest', 'sc'];
  let zweiVor = false;
  if (import.meta.env && import.meta.env.DEV) window.__rrCur = cur;   // nur Entwicklung: Ringposition für Tests (Sprünge messen)
  let claimFade = -1; const claimTxt = calmPins[0].querySelector('.txt');
  let engrMode = null, engrT0 = 0, dirty = true, hintGone = false, engravedN = -1, dotOn = -1, trackX = -1;
  const FLOOR = -(R + T) - 0.01;
  function frame() {
    const tg = target(); lastTg = tg;
    if (import.meta.env && import.meta.env.DEV) window.__rrTg = tg;   // nur Entwicklung: Ziel der Ringpose für Tests
    // zweiter Auftritt hängt 1:1 am Inhalt (kein Nachziehen); Wechsel springt (Ring ist dabei verdeckt). Liegt das Ziel plötzlich weit weg
    // (z. B. nach dem Fall weitergescrollt), gleitet er hin statt zu springen.
    const zGap = tg.zwei && zweiVor ? Math.hypot(tg.x - cur.x, tg.y - cur.y) + Math.abs(tg.sc - cur.sc) : 0;
    const f = reduce || tg.auf ? 1 : tg.zwei || zweiVor ? (zGap > 0.35 ? 0.2 : 1) : 0.12; zweiVor = tg.zwei;
    // Schreiben: Hero synchron zur Gravur, ruhige Sektionen während sie angedockt sind
    const y = scrollPos();
    const spOn = stepIntro(y);
    // Schreiben läuft von selbst ab, sobald die Headline ins Bild kommt (nicht an den Scroll gekoppelt → kein Loch im Satz)
    { const now = performance.now(), top0 = scEl ? scEl.getBoundingClientRect().top : 0;
      writers.forEach(wr => {
        if (!wr || wr.ext) return;
        if (wr.t0 === undefined && !wr.hold) { const r = wr.em.getBoundingClientRect(); if (r.top - top0 < viewH() * 0.8 && r.bottom - top0 > 0) wr.t0 = now; }
        const dur = 500 + wr.word.length * 120;
        setWrite(wr, reduce ? 1 : wr.t0 === undefined ? 0 : clamp((now - wr.t0) / dur));
      }); }
    // Typo-Satz tritt zurück, sobald der Ring entsteht
    { const g = G.claim, pin = clamp((y - g.top) / Math.max(1, g.end - g.top)), fo = seg(pin, 0.38, 0.6);
      if (Math.abs(fo - claimFade) > 1e-3) { claimFade = fo; claimTxt.style.opacity = String(1 - fo * 0.95); claimTxt.style.transform = `translate3d(0,${(-fo * 24).toFixed(2)}vh,0)`; } }
    setForm(reduce ? (tg.form > 0 ? 1 : 0) : tg.form, tg.amb, performance.now() / 1000);
    // Gravur „1955“ – bleibt danach im Ring
    // Gravur: „Seit 1955 ♥“, bis sich das Paar in der Station in Position dreht – dann graviert sich Name + Datum Buchstabe für Buchstabe
    { const mode = tg.station === 0 && Math.abs(cur.yaw - YAW) < 0.35 ? 'names' : tg.pair > 0.02 ? 'leer' : 'seit';   // sobald der Partnerring dazukommt, verschwindet „Seit 1955“
      if (mode !== engrMode) { engrMode = mode; engrT0 = performance.now(); engravedN = -1; }
      if (engrMode === 'seit') { if (engravedN !== 99) { EA.draw('Seit 1955', 99, true); E2.draw('', 0); engravedN = 99; } }
      else if (engrMode === 'leer') { if (engravedN !== 98) { EA.draw('', 0); E2.draw('', 0); engravedN = 98; } }
      else { const nn = reduce ? 99 : Math.floor((performance.now() - engrT0) / 55);
        if (nn !== engravedN && engravedN < ENG_HE.length) { EA.draw(ENG_HE, nn); E2.draw(ENG_SHE, nn); engravedN = Math.min(nn, ENG_HE.length); } } }
    // Steine
    const rd = v => reduce ? Math.round(v) : v, sh = { form: tg.form, pair: rd(tg.pair), p01: rd(tg.p01), p12: rd(tg.p12), s2: rd(tg.s2), sB: rd(tg.sB), sC: rd(tg.sC), zw: tg.zw, zv: tg.zv, zn: tg.zn, zt: rd(tg.zt) };
    const key = Object.values(sh).map(v => v.toFixed(3)).join();
    if (key !== stoneKey) { setShapes(sh); stoneKey = key; }
    // horizontale Spur + Fortschrittspunkte
    if (Math.abs(tg.track - trackX) > 1e-4) { track.style.transform = `translate3d(${(-tg.track * 100 / 3).toFixed(3)}%,0,0)`; trackX = tg.track; }
    // Materialwahl erst zeigen, wenn das Eheringpaar fertig in der Endposition steht
    { const on = (tg.station >= 1 || (tg.station === 0 && tg.s2 > 0.95)) && tg.exit < 0.3; if (metalEl && on !== metalOn) { metalOn = on; metalEl.classList.toggle('is-on', on); metalEl.inert = !on; } }
    // Ausrollen: Switch ist weg, bevor der Ring ihn erreicht (schnell), Stationstext blendet langsamer aus
    if (metalEl) { const sw = seg(tg.exit, 0, 0.3), v = sw > 0 ? String(1 - sw) : ''; if (metalEl._o !== v) { metalEl._o = v; metalEl.style.opacity = v; metalEl.style.transition = v ? 'none' : ''; } }
    { const tf = ease(seg(tg.exit, 0.05, 1)), v = tf > 0 ? String(1 - tf) : ''; const el = panelTxt[2]; if (el && el._o !== v) { el._o = v; el.style.opacity = v; } }
    if (tg.station !== dotOn) { dots.forEach((d, i) => d.classList.toggle('on', i <= tg.station)); dotOn = tg.station; }
    // Ring
    const poseMoved = RK_KEYS.some(k => Math.abs(tg[k] - cur[k]) > 1e-4);   // vor dem Nachführen messen: bei f = 1 ist cur sofort am Ziel
    for (const k of RK_KEYS) cur[k] += (tg[k] - cur[k]) * f;
    pose.position.set(cur.x, cur.y, 0); pose.scale.setScalar(cur.sc);
    // Headline und Kennzahlen: der fahrende Ring legt sie frei (weiche Kante an der Ringmitte)
    for (const g in FREI) { const X0 = ZS.frei[g];
      FREI[g].forEach(el => {
        let m = '';
        if (X0 === -1e5) m = 'linear-gradient(transparent,transparent)';
        else if (X0 && X0.y !== undefined) { const Y = X0.y - el.getBoundingClientRect().top; m = `linear-gradient(180deg,#000 ${(Y - 32).toFixed(0)}px,transparent ${Y.toFixed(0)}px)`; }
        else if (X0 && X0.x !== undefined) { const r = el.getBoundingClientRect(), X = X0.x - r.left; if (X < r.width + 32) m = `linear-gradient(90deg,#000 ${(X - 32).toFixed(0)}px,transparent ${X.toFixed(0)}px)`; }
        if (el._m !== m) { el._m = m; el.style.webkitMaskImage = el.style.maskImage = m; }
      }); }
    // Collage: der Ring steuert sie (data-rr-steuert), Bilder und Notizen bekommen data-rr-da, sobald er vorbeikommt (CSS in WirCollage)
    if (COLL.box) { const c = ZS.coll, an = !!c; if (COLL.box._an !== an) { COLL.box._an = an; COLL.box.toggleAttribute('data-rr-steuert', an); }
      COLL.els.forEach((el, i) => { const d = !!c && c[i]; if (el._d !== d) { el._d = d; el.toggleAttribute('data-rr-da', d); } }); }
    if (Z.stmt) { const z = tg.zwei && AUF.an ? '0' : ''; if (Z.stmt._z !== z) { Z.stmt._z = z; Z.stmt.style.zIndex = z; } }   // nach einem Auftritt: Statement + Wahl unter den Canvas, der Ring liegt sichtbar darauf
    { const z = ZS.vorText ? '0' : ''; FREI.h.forEach(el => { if (el._z !== z) { el._z = z; el.style.zIndex = z; } }); }   // Textspalte unter den Canvas (z-1) legen
    if (Z.ziel) { const m = !!(tg.zwei && ZS.mass && !drag.on && !dreh.u && Math.abs(uY) + Math.abs(uT) < 0.02);   // Maß nur am ruhenden Ring (nicht beim Drehen) if (Z.ziel._m !== m) { Z.ziel._m = m; Z.ziel.classList.toggle('mass-an', m); }
      const d = !!(tg.zwei && ZS.da), sec = Z.ziel.closest('section'); if (sec && sec._da !== d) { sec._da = d; sec.classList.toggle('ring-da', d); } }
    if (Z.bild) { const v = ZS.bild === null ? '' : ZS.bild.toFixed(3); if (Z.bild._o !== v) { Z.bild._o = v; Z.bild.style.opacity = v; } }
    pose.rotation.set(cur.tilt, cur.yaw, 0, 'YXZ');
    // Drehen per Ziehen: beim Loslassen schwingt der Ring mit etwas Schwung weiter und federt in die Produktpose zurück
    const nowF = performance.now(), dF = Math.min(3, Math.max(0.5, (nowF - (lastF || nowF - 16.7)) / 16.7)); lastF = nowF;   // bildratenunabhängig (60/120 Hz)
    if (!drag.on && !drehen('u', nowF)) { uVY += -uY * 0.05 * dF; uVY *= Math.pow(0.86, dF); uY += uVY * dF; uVT += -uT * 0.06 * dF; uVT *= Math.pow(0.84, dF); uT += uVT * dF; }
    const uLive = drag.on || !!dreh.u || Math.abs(uY) + Math.abs(uVY) + Math.abs(uT) + Math.abs(uVT) > 1e-4;
    spinG.rotation.z = cur.spin; spin2G.rotation.z = cur.spin;
    uB.position.z = -lerp(SEP0, SEP1 + (narrow() ? 0.2 : 0.4) * ease(clamp(sh.p01)), ease(clamp(Math.abs(cur.yaw / YAW))));   // Partnerring tritt neben den Ehering, zwei Solitäre brauchen mehr Abstand (mobil weniger, sonst kleben sie am Rand)
    { const base = uB.position.z, c = sh.pair * (1 - sh.p12) > 0.01 ? base / 2 : 0;   // Drehteller-Mitte = Mitte des Paares
      uB.position.z = base - c; spinG.position.z = -c; uG.position.z = c; uG.rotation.set(uT, uY, 0, 'YXZ'); }
    // zweiter Auftritt: Partnerring und klassischer Solitär sitzen auf derselben Mitte wie der Ehering (eine Form, Lieblingsring)
    if (tg.zwei) { uB.position.set(0, 0, 0); spinG.position.z = 0; uG.position.z = 0; } else uB.position.y = -(OUT - OUT2);
    { const k = tg.zwei ? ANH.k : 0, sR = k < 0.5 ? 1 - ease(k * 2) : 0, sP = k > 0.5 ? backOut((k - 0.5) * 2) : 0;   // Ring schrumpft weg, Anhänger springt auf (und umgekehrt)
      const r = Math.max(sR, 1e-3); if (ringG.scale.x !== r) { ringG.scale.setScalar(r); uB.scale.setScalar(r); }
      ringG.visible = uB.visible = sR > 1e-3; pendZ.visible = sP > 1e-3; pendZ.scale.setScalar(Math.max(sP, 1e-3) * OUT / pivot.userData.rd); }
    pose.updateMatrixWorld(true); invA.copy(ringG.matrixWorld).invert(); inv2.copy(ring2G.matrixWorld).invert();
    { const pv = sh.pair * (1 - sh.p12); spin2G.getWorldPosition(_v); shadow2.position.set(_v.x, cur.y + FLOOR, _v.z); shadow2.visible = pv > 0.01; shadow2.material.opacity = Math.max(0, cur.rest * cur.rest) * pv; }
    spinG.getWorldPosition(_v2); shadow.position.set(_v2.x, cur.y + FLOOR * cur.sc, _v2.z);   // Schatten wächst mit der Ringgröße (Typo-Satz am Tablet)
    shadow.rotation.z = -cur.yaw;
    shadow.scale.set(0.55 + Math.abs(Math.sin(cur.yaw)) * 0 + (1 - Math.abs(cur.yaw / YAW)) * 1.2, 1.9 - (1 - Math.abs(cur.yaw / YAW)) * 1.3, 1).multiplyScalar(cur.sc);
    shadow.material.opacity = Math.max(0, cur.rest * cur.rest);
    // Desktop: Stationstext wird erst sichtbar, wo der Ring an ihm vorbeigerollt ist (weiche Kante links vom Ring)
    if (!narrow() && tg.station >= -1) {
      const hr = host.getBoundingClientRect(); _v.set(cur.x - Math.max(0.68, 1.25 * Math.abs(Math.cos(cur.yaw)) + 0.22 * Math.abs(Math.sin(cur.yaw))), cur.y, 0).project(cam);   // linke Kante des Rings, je nach Drehung
      const ringL = hr.left + (_v.x + 1) / 2 * hr.width, inHs = y > G.hs.top - viewH() && y < G.hs.end + viewH();
      panelTxt.forEach(el => {
        const r = el.getBoundingClientRect(), X = ringL - r.left, open = !inHs || X > r.width + 48;
        const m = open ? '' : `linear-gradient(90deg,#000 ${(X - 48).toFixed(0)}px,transparent ${X.toFixed(0)}px)`;
        if (el._m !== m) { el._m = m; el.style.webkitMaskImage = el.style.maskImage = m; }
      });
    } else if (panelTxt[0]._m) panelTxt.forEach(el => { el._m = ''; el.style.webkitMaskImage = el.style.maskImage = ''; });
    shadow2.rotation.z = shadow.rotation.z; shadow2.scale.copy(shadow.scale).multiplyScalar(0.9);
    if (dragHint && !hintDone && !reduce) {
      const b = hitBox(), show = !!b && !drag.on && Math.abs(uY) + Math.abs(pY) < 0.12;   // Hinweis bleibt stehen, solange sich etwas drehen lässt (Ringe und Anhänger)
      if (show) {
        let { x1 } = b, top = b.y0 + 8 - dragHint.offsetHeight / 2;   // zweizeilig: um eine Zeile höher, sonst liegt „oder klicken“ auf dem Ring
        if (b.zwei) { const p = ZS.px; x1 = p.x + p.r * 0.95; top = Math.max(b.y0, p.y - p.r * 0.85) - dragHint.offsetHeight / 2; }   // Garantien: rechts oben am Ring, wie in der Ring-Reise
        else if (LAY.y !== null) { const hr = host.getBoundingClientRect(); _v.set(HINT_X * LAY.sc, LAY.y, 0).project(cam); x1 = hr.left + (_v.x + 1) / 2 * hr.width; top = hr.top + LAY.hintTop; }   // mobil: oben in der Ringfläche, in jeder Station an derselben Stelle
        dragHint.style.left = Math.min(x1 - 4 * 16, innerWidth - dragHint.offsetWidth - 12) + 'px'; dragHint.style.top = top + 'px';
      }
      if (show !== hintShown) { hintShown = show; dragHint.classList.toggle('on', show); }
    }
    if (hint && !hintGone && y > 40) { hintGone = true; hint.style.opacity = 0; }
    if ((!drag.on || drag.who !== 'p') && !drehen('p', nowF)) { pVY += -pY * 0.05 * dF; pVY *= Math.pow(0.86, dF); pY += pVY * dF; pVT += -pT * 0.06 * dF; pVT *= Math.pow(0.84, dF); pT += pVT * dF; }
    // Anhänger: hängt wie ein Pendel an einem Punkt über dem Bild, schwingt von rechts herein und pendelt gedämpft aus
    let pendLive = false;
    { _v.set(cur.x - OUT, cur.y, 0).project(cam);
      const pt = pendTarget(tg.exit >= 1 && _v.x > 1);   // linke Kante des Memoire-Rings liegt rechts außerhalb des Bildes
      if (pt) {
        if (!hangG.visible) { hangG.visible = true; swing = SW0; swingV = 0; dropped = false; hangG.position.set(pt.x, pt.y + HANG, 0); }
        if (pt.go) dropped = true;                       // einmal losgelassen, bleibt es so, bis der Anhänger die Bühne ganz verlassen hat
        if (reduce) { swing = 0; swingV = 0; }
        else if (dropped) { swingV += -Math.sin(swing) * 0.014 * dF; swingV *= Math.pow(0.94, dF); swing += swingV * dF; }   // echtes Pendel: Rückstellkraft ~ sin(Auslenkung), fällt erst langsam, dann immer schneller; Dämpfung 0.94 → nach ~2 s ruhig
        else { swing = SW0; swingV = 0; }                // wartet rechts, noch gehalten
        const t = performance.now() / 1000;
        pivot.rotation.set(0.1 + pT, (reduce ? -0.15 : -0.15 + Math.sin(t * 0.6) * 0.28) + pY, -swingV * 4);   // Anhänger dreht leicht nach (vor shapeChain: die Kette folgt der Drehung)
        // Kette atmet mit: schnell = Stränge rücken zusammen, an den Umkehrpunkten öffnen sie sich wieder (eigene, träge Feder)
        if (!reduce) { sprV += ((1 - Math.min(0.3, Math.abs(swingV) * 14)) - spr) * 0.06; sprV *= 0.86; spr += sprV;
          lean += (Math.max(-0.25, Math.min(0.25, swing * 0.5)) - lean) * 0.1; bow += (-swingV * 5 - bow) * 0.12;
          shapeChain(spr, lean, bow); layChain(); }   // Feder + Dämpfung → Überschwingen wie ein echtes Pendel
        const hy = pt.follow ? pt.y + HANG : hangG.position.y + (pt.y + HANG - hangG.position.y) * f;   // beim Mitscrollen direkt, sonst ruckelt er dem Inhalt hinterher
        hangG.position.set(pt.x, hy, 0); hangG.rotation.z = swing;
        pendLive = !reduce || Math.abs(swingV) > 1e-5 || Math.abs(pt.y + HANG - hy) > 1e-4;
      } else if (hangG.visible) { hangG.visible = false; pendLive = true; }
    }
    const moving = poseMoved || RK_KEYS.some(k => Math.abs(tg[k] - cur[k]) > 1e-4) || dirty || pendLive || uLive || !!dreh.p || spOn;
    if (moving && !document.hidden) { renderer.render(scene, cam); dirty = false; }
    if (!stopped) rafId = requestAnimationFrame(frame);
  }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { if (stopped) return; measure(); layout(); buildAll(); rafId = requestAnimationFrame(frame); });
  function destroy() {
    stopped = true; cancelAnimationFrame(rafId); offs.forEach(f => f()); scrub.kill(); if (modTw) modTw.kill(); if (gvTw) gvTw.kill(); if (anhTw) anhTw.kill();
    document.documentElement.classList.remove('rr-grab', 'rr-grabbing');
    scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; (Array.isArray(m) ? m : m ? [m] : []).forEach(x => { if (x.map) x.map.dispose(); x.dispose(); }); });
    renderer.dispose(); renderer.domElement.remove();
  }
  return { destroy, lieblingsring, garantie };
}
