import * as THREE from 'three';
import { RoomEnvironment } from 'https://unpkg.com/three@0.160.0/examples/jsm/environments/RoomEnvironment.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = matchMedia('(max-width: 760px)').matches;

const C = { green: 0x22d07a, teal: 0x10b5a6, blue: 0x1f5fd6, navy: 0x0b1f3a, lime: 0x8be04e, white: 0xffffff, paper: 0xf6f3ea };

function mat(color, o = {}) {
  return new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.15, ...o });
}

function makeBook(cover) {
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.32, 1.15), mat(cover));
  const p = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.24, 1.08), mat(C.paper, { roughness: 0.7, clearcoat: 0 }));
  p.position.x = 0.06;
  const band = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.34, 0.12), mat(C.lime));
  band.position.z = -0.32;
  g.add(c, p, band);
  return g;
}

function makeStack() {
  const g = new THREE.Group();
  [C.blue, C.green, C.navy].forEach((col, i) => {
    const b = makeBook(col);
    b.position.y = i * 0.36;
    b.rotation.y = (i - 1) * 0.22;
    g.add(b);
  });
  return g;
}

function makeCap() {
  const g = new THREE.Group();
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 1.7), mat(C.navy));
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.45, 40), mat(C.navy));
  base.position.y = -0.26;
  const button = new THREE.Mesh(new THREE.SphereGeometry(0.08, 20, 20), mat(C.lime));
  button.position.y = 0.06;
  const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.7, 8), mat(C.lime));
  tassel.position.set(0.8, -0.3, 0.1);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 12), mat(C.lime));
  tip.position.set(0.8, -0.7, 0.1);
  g.add(board, base, button, tassel, tip);
  g.rotation.y = Math.PI / 4;
  return g;
}

function makePencil() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.8, 6), mat(C.green));
  const wood = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.35, 6), mat(0xf2d3a2, { clearcoat: 0, roughness: .8 }));
  wood.position.y = -1.07; wood.rotation.x = Math.PI;
  const lead = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 6), mat(C.navy));
  lead.position.y = -1.26; lead.rotation.x = Math.PI;
  const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.2, 16), mat(0xcfd8e3, { metalness: .9, roughness: .25 }));
  ferrule.position.y = 1;
  const eraser = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.18, 16), mat(0xff9aa8));
  eraser.position.y = 1.18;
  g.add(body, wood, lead, ferrule, eraser);
  return g;
}

function makeBulb() {
  const g = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 32), new THREE.MeshPhysicalMaterial({ color: C.lime, emissive: C.lime, emissiveIntensity: 0.35, roughness: 0.1, transmission: 0.4, thickness: 0.5, clearcoat: 1 }));
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.35, 24), mat(0xcfd8e3, { metalness: .9, roughness: .3 }));
  neck.position.y = -0.55;
  g.add(glass, neck);
  return g;
}

function scene3d(canvas, { variant }) {
  if (!canvas) return;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 14);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xbfe9d8, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(5, 8, 6);
  scene.add(key);

  const items = [];
  const add = (obj, pos, scale = 1, speed = 1) => {
    obj.position.set(...pos);
    obj.scale.setScalar(scale);
    obj.userData = { base: new THREE.Vector3(...pos), speed, phase: Math.random() * Math.PI * 2, rot: new THREE.Vector3((Math.random() - .5) * .4, (Math.random() - .5) * .6, (Math.random() - .5) * .3) };
    obj.rotation.set(Math.random() * .6, Math.random() * Math.PI, Math.random() * .4);
    scene.add(obj); items.push(obj);
  };

  if (variant === 'hero') {
    add(makeStack(), [-7.8, -3.4, -1], 1.05, .7);
    add(makeCap(), [6.6, 4.1, -2], 1.0, .9);
    add(makePencil(), [-6.6, 3.6, -1.5], 0.9, 1.1);
    add(makeBulb(), [1.2, 5.2, -4], 0.9, 1);
    add(makeBook(C.teal), [7.4, -4, -1], 1.1, .8);
    add(new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.24, 32, 80), mat(C.green)), [-2.5, -5.4, -3], 1, 1.2);
    add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 0), mat(C.blue, { flatShading: true })), [-3.4, 5.6, -5], 1, 1.3);
    add(new THREE.Mesh(new THREE.SphereGeometry(0.45, 32, 32), mat(C.lime)), [3.2, -5.6, -2], 1, 1.4);
    add(new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0), mat(C.teal, { flatShading: true })), [9.5, 0.8, -5], 1, 1);
    add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 24), mat(C.blue)), [-9.6, 0.6, -4], 1, 1.6);
    add(new THREE.Mesh(new THREE.TorusKnotGeometry(0.4, 0.13, 100, 16), mat(C.blue)), [4.2, 6.4, -7], 1, .9);
    if (mobile) items.forEach(o => o.scale.multiplyScalar(.7));
  } else if (variant === 'page') {
    add(makeCap(), [8.2, 4.6, -3], 0.9, .8);
    add(makePencil(), [-8.6, -3.8, -2], 0.8, 1);
    add(makeBook(C.blue), [-8.8, 4.4, -4], 0.9, .7);
    add(new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.2, 32, 80), mat(C.green)), [1.5, -5.4, -4], 1, 1.2);
    add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 0), mat(C.teal, { flatShading: true })), [-1.5, 5.6, -6], 1, 1.3);
    add(new THREE.Mesh(new THREE.SphereGeometry(0.35, 32, 32), mat(C.lime)), [9.5, -3, -5], 1, 1.4);
    if (mobile) items.forEach(o => o.scale.multiplyScalar(.6));
  } else {
    const glass = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .05, transmission: .85, thickness: 1, clearcoat: 1, ior: 1.4 });
    add(new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.45, 40, 100), glass(0xffffff)), [6.5, 1.5, -2], 1, .6);
    add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 1), glass(0xd9fbe8)), [8.5, -3, -3], 1, .8);
    add(new THREE.Mesh(new THREE.SphereGeometry(0.7, 40, 40), mat(0xffffff)), [4.2, -3.6, 0], 1, 1);
    add(makeCap(), [9.2, 3.8, -3], 1.1, .7);
    add(makeStack(), [3.8, 3.6, -4], .9, .5);
  }

  const mouse = new THREE.Vector2(), target = new THREE.Vector2();
  addEventListener('pointermove', e => { target.set(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5); }, { passive: true });

  let w = 0, h = 0;
  function resize() {
    const r = canvas.getBoundingClientRect();
    if (r.width === w && r.height === h) return;
    w = r.width; h = r.height;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Pull camera back on narrow screens so objects frame the content
    camera.position.z = w < 760 ? 20 : 14;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop(); }).observe(canvas);

  const clock = new THREE.Clock();
  let raf = 0, scrollY = 0;
  addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });

  function frame() {
    const t = clock.getElapsedTime();
    mouse.lerp(target, 0.05);
    items.forEach(o => {
      const u = o.userData;
      o.position.y = u.base.y + Math.sin(t * .8 * u.speed + u.phase) * .35;
      o.position.x = u.base.x + Math.cos(t * .5 * u.speed + u.phase) * .15;
      if (!reduce) {
        o.rotation.x += u.rot.x * .01;
        o.rotation.y += u.rot.y * .01;
        o.rotation.z += u.rot.z * .01;
      }
    });
    camera.position.x = mouse.x * 1.4;
    camera.position.y = -mouse.y * 1.0 + (variant === 'hero' ? scrollY * 0.002 : 0);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }
  function loop() {
    cancelAnimationFrame(raf);
    if (!visible) return;
    frame();
    if (!reduce) raf = requestAnimationFrame(loop);
  }
  loop();
}

scene3d(document.getElementById('hero3d'), { variant: 'hero' });
scene3d(document.getElementById('cta3d'), { variant: 'cta' });
document.querySelectorAll('canvas.page3d').forEach(c => scene3d(c, { variant: 'page' }));
