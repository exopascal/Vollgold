// 3D-Ebene des Ring-Konfigurators (three.js). Wird erst im Browser aus RingKonfigurator.client.vue nachgeladen.
// startKonfigurator(canvas, host, { hdri }) -> { show(ansicht, animiert), destroy() }
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { MATERIALS, PROFILES, ROUGH, STONE_D } from './ringKonfigurator.daten.js'

const pe = (v, n) => Math.sign(v) * Math.pow(Math.abs(v), 2 / n);
const hash = (i, j) => { const h = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return h - Math.floor(h); };
const metal = (hex, rough) => new THREE.MeshStandardMaterial({ color:hex, metalness:1, roughness:rough, envMapIntensity:1.15 });
function bandColor(bands, yn){ for (const [a,b,c] of bands) if (yn >= a && yn <= b) return c; return bands[0][2]; }

const stoneMat = new THREE.MeshPhysicalMaterial({
  color:0xf4f8ff, metalness:1, roughness:0.02, flatShading:true, envMapIntensity:2.4,
  iridescence:0.7, iridescenceIOR:1.8, iridescenceThicknessRange:[200, 600]
});
function brilliantGeo(d){
  const r = d/2;
  const p = [[0.001,-0.43*d],[r,0],[r,0.03*d],[0.27*d,0.16*d],[0.001,0.16*d]].map(([x,y]) => new THREE.Vector2(x,y));
  const g = new THREE.LatheGeometry(p, 16).toNonIndexed(); g.computeVertexNormals(); return g;
}

function buildRing(o){
  const prof = PROFILES[o.style], mat = MATERIALS[o.mat], rough = ROUGH[o.surface];
  const r0 = o.innerR + o.thick/2, a = o.width/2, b = o.thick/2, Rout = r0 + b;
  const pts = [], N = 160;
  for (let i = 0; i <= N; i++){
    const t = Math.PI + (i/N) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
    const n = c > 0 ? prof.nOut : prof.nIn;
    pts.push(new THREE.Vector2(r0 + b * pe(c, n), a * pe(s, n)));
  }
  let geo = new THREE.LatheGeometry(pts, 220);
  geo.deleteAttribute('normal'); geo.deleteAttribute('uv');
  geo = mergeVertices(geo, 1e-4);
  const pos = geo.attributes.position;

  if (o.surface === 'hammer'){
    const cell = 0.95, cellsU = Math.max(8, Math.round(2*Math.PI*r0/cell)), cu = 2*Math.PI*r0/cellsU;
    for (let i = 0; i < pos.count; i++){
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), r = Math.hypot(x, z);
      let w = Math.min(1, Math.max(0, (r - r0) / b)); if (w <= 0) continue; w = w * w;
      let th = Math.atan2(z, x); if (th < 0) th += Math.PI*2;
      const u = th * r0 / cu, v = (y + a + 3) / cell, iu = Math.floor(u), iv = Math.floor(v);
      let best = 9;
      for (let du = -1; du <= 1; du++) for (let dv = -1; dv <= 1; dv++){
        const wu = ((iu + du) % cellsU + cellsU) % cellsU, cv = iv + dv + o.seed * 31;
        const fx = iu + du + hash(wu, cv), fy = iv + dv + hash(cv * 7 + 1, wu * 3 + 2);
        best = Math.min(best, Math.hypot((u - fx) * cu, (v - fy) * cell));
      }
      const k = Math.min(1, best / (cell * 0.75)), disp = -0.1 * (1 - k*k) * w, ratio = (r + disp) / r;
      pos.setX(i, x * ratio); pos.setZ(i, z * ratio);
    }
  }
  const col = new Float32Array(pos.count * 3), tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++){ tmp.set(bandColor(mat.bands, pos.getY(i) / a)); col.set([tmp.r, tmp.g, tmp.b], i*3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();

  const group = new THREE.Group();
  group.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color:0xffffff, vertexColors:true, metalness:1, roughness:rough, envMapIntensity:1.15 })));

  if (prof.milgrain){
    const n = prof.nOut, yy = 0.84, s = Math.pow(yy, n/2), c = Math.sqrt(1 - s*s), xr = r0 + b * Math.pow(c, 2/n) - 0.03;
    const count = Math.floor(2*Math.PI*xr / 0.3);
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 10, 8), metal(bandColor(mat.bands, 0.9), rough), count*2);
    const m = new THREE.Matrix4(); let k = 0;
    for (const side of [-1, 1]) for (let i = 0; i < count; i++){
      const th = i / count * Math.PI * 2;
      m.makeTranslation(Math.cos(th)*xr, side*a*yy, Math.sin(th)*xr); im.setMatrixAt(k++, m);
    }
    group.add(im);
  }

  if (o.stones){
    const size = o.stoneSize, d = STONE_D[size], n = size === 'reihe' ? 5 : 1;
    const step = (d + 0.32) / Rout, sg = brilliantGeo(d);
    const colletMat = metal(bandColor(mat.bands, 0), rough);
    for (let i = 0; i < n; i++){
      const pivot = new THREE.Group(); pivot.rotation.y = (i - (n-1)/2) * step;
      const st = new THREE.Mesh(sg, stoneMat);
      st.rotation.z = -Math.PI/2; st.position.x = Rout + 0.03 - 0.16*d; pivot.add(st);
      const col = new THREE.Mesh(new THREE.TorusGeometry(d/2 + 0.05, 0.065, 8, 40), colletMat);
      col.rotation.y = Math.PI/2; col.position.x = Rout - 0.01; pivot.add(col);
      group.add(pivot);
    }
  }
  // Lathe-Achse (Y) -> Blickrichtung (Z), Stein (+X) -> oben (+Y)
  group.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(
    new THREE.Vector3(0,1,0), new THREE.Vector3(0,0,1), new THREE.Vector3(1,0,0)));
  const holder = new THREE.Group(); holder.add(group); return holder;
}

function disposeTree(obj){
  obj.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== stoneMat) o.material.dispose(); });
}


export function startKonfigurator(canvas, host, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture
  let stopped = false
  // Studio-Licht der Seite (wie auf der Startseite); bis es geladen ist, steht das Raum-Licht
  fetch(opts.hdri || '/hdri/studio.exr').then(r => r.arrayBuffer()).then(buf => {
    if (stopped) return
    const d = new EXRLoader().parse(buf)
    const tex = new THREE.DataTexture(d.data, d.width, d.height, d.format, d.type)
    tex.mapping = THREE.EquirectangularReflectionMapping; tex.colorSpace = THREE.LinearSRGBColorSpace
    tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false; tex.flipY = false; tex.needsUpdate = true
    const env = pmrem.fromEquirectangular(tex).texture; tex.dispose()
    scene.environment = env
  }).catch(() => {})

  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(10, 20, 15); scene.add(key)
  const rim = new THREE.DirectionalLight(0xfff1dd, 0.8); rim.position.set(-15, 8, -10); scene.add(rim)

  const sc = document.createElement('canvas'); sc.width = sc.height = 256
  const g = sc.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  gr.addColorStop(0, 'rgba(80,60,40,0.30)'); gr.addColorStop(1, 'rgba(80,60,40,0)')
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256)
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(52, 24), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }))
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -11.4; scene.add(shadow)

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 500)
  const target = new THREE.Vector3(0, -0.5, 0)
  camera.position.set(0, 9, 50)
  const controls = new OrbitControls(camera, canvas)
  controls.target.copy(target)
  controls.enableDamping = true; controls.enablePan = false
  controls.minDistance = 22; controls.maxDistance = 120
  controls.maxPolarAngle = Math.PI * 0.62
  controls.autoRotate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  controls.autoRotateSpeed = 0.7
  controls.addEventListener('start', () => opts.onBewegt && opts.onBewegt())

  const pair = new THREE.Group(); scene.add(pair)
  let pop = 1

  function resize() {
    const w = host.clientWidth, h = host.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h; camera.updateProjectionMatrix()
    const dist = 50 * Math.max(1, 1.55 / camera.aspect)
    const dir = camera.position.clone().sub(target).normalize()
    camera.position.copy(target).add(dir.multiplyScalar(dist))
  }
  const ro = new ResizeObserver(resize); ro.observe(host); resize()

  function show(v, animiert = true) {
    ;[...pair.children].forEach(c => { pair.remove(c); disposeTree(c) })
    const A = buildRing({ innerR: 9.7, thick: 1.7, width: v.wA, style: v.sA, surface: v.surface, mat: v.mat, stones: v.stonesA, stoneSize: 'dezent', seed: 1 })
    A.position.set(-5.8, 0.8, -2.5); A.rotation.set(-0.12, 0.5, 0)
    const B = buildRing({ innerR: 8.6, thick: 1.6, width: v.wB, style: v.sB, surface: v.surface, mat: v.mat, stones: v.stonesB, stoneSize: v.stoneSize, seed: 2 })
    B.position.set(6.2, -0.4, 2.6); B.rotation.set(0.05, -0.55, 0.08)
    pair.add(A, B)
    if (animiert) pop = 0.93
  }

  let raf = 0
  const loop = () => {
    raf = requestAnimationFrame(loop)
    pop += (1 - pop) * 0.12
    pair.scale.setScalar(pop)
    controls.update()
    renderer.render(scene, camera)
  }
  loop()

  return {
    show,
    destroy() {
      stopped = true; cancelAnimationFrame(raf); ro.disconnect(); controls.dispose()
      ;[...pair.children].forEach(c => disposeTree(c))
      pmrem.dispose(); renderer.dispose()
    }
  }
}
