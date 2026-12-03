/**
 * "Walk through the frames" — a tunnel of floating photo prints.
 * The camera dollies forward as the visitor scrolls.
 *
 * Built to stay cheap:
 *  - MeshBasicMaterial only (no lights, no shadows, no post-processing)
 *  - one shared plane geometry, small textures (~640px)
 *  - pixel ratio capped, render loop paused when off-screen / tab hidden
 */
import {
  Color,
  Fog,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  TextureLoader,
  WebGLRenderer,
} from 'three';

const IVORY = 0xf2ede5;
const PAPER = 0xfbf8f3;
const OXBLOOD = 0x50121e;
const SPACING = 2.3;

// deterministic pseudo-random so the layout is the same on every visit
function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

export function createFrameTunnel(container, { images, getProgress, mobile = false, onReady }) {
  const width = () => container.clientWidth || window.innerWidth;
  const height = () => container.clientHeight || window.innerHeight;

  const renderer = new WebGLRenderer({ antialias: window.devicePixelRatio < 2, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 1.75));
  renderer.setSize(width(), height());
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(IVORY, 1);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.appendChild(renderer.domElement);

  const scene = new Scene();
  scene.background = new Color(IVORY);
  scene.fog = new Fog(IVORY, 5, mobile ? 18 : 24);

  const camera = new PerspectiveCamera(mobile ? 60 : 45, width() / height(), 0.1, 80);
  camera.position.set(0, 0, 6);

  const geo = new PlaneGeometry(1, 1);
  const loader = new TextureLoader();
  loader.setCrossOrigin('anonymous');
  const rand = rng(1907);
  const count = mobile ? 10 : 16;
  const frames = [];
  const disposables = [geo];
  let loaded = 0;

  for (let i = 0; i < count; i++) {
    const group = new Group();
    const side = i % 2 === 0 ? -1 : 1;
    const spread = mobile ? 0.75 + rand() * 0.6 : 1.7 + rand() * 1.5;
    const base = { x: side * spread, y: (rand() - 0.5) * (mobile ? 2.6 : 2.2), z: -i * SPACING - 2.5 };
    const h = (mobile ? 1.1 : 1.4) + rand() * 0.6;

    const shadowMat = new MeshBasicMaterial({ color: OXBLOOD, transparent: true, opacity: 0.07, depthWrite: false });
    const borderMat = new MeshBasicMaterial({ color: PAPER });
    const photoMat = new MeshBasicMaterial({ color: 0xd8cec2 });
    disposables.push(shadowMat, borderMat, photoMat);

    const shadow = new Mesh(geo, shadowMat);
    const border = new Mesh(geo, borderMat);
    const photo = new Mesh(geo, photoMat);
    shadow.position.set(0.07, -0.09, -0.02);
    photo.position.z = 0.002;

    const setAspect = (aspect) => {
      photo.scale.set(h * aspect, h, 1);
      border.scale.set(h * aspect + 0.12, h + 0.12, 1);
      shadow.scale.copy(border.scale);
    };
    setAspect(0.8);

    group.add(shadow, border, photo);
    group.position.set(base.x, base.y, base.z);
    group.rotation.set((rand() - 0.5) * 0.14, -side * (0.18 + rand() * 0.22), (rand() - 0.5) * 0.12);
    scene.add(group);
    frames.push({ group, base, phase: rand() * Math.PI * 2, speed: 0.35 + rand() * 0.35, rotZ: group.rotation.z });

    const src = images[i % Math.max(images.length, 1)];
    if (src) {
      loader.load(
        src,
        (tex) => {
          tex.colorSpace = SRGBColorSpace;
          tex.anisotropy = 4;
          photoMat.map = tex;
          photoMat.color.set(0xffffff);
          photoMat.needsUpdate = true;
          disposables.push(tex);
          if (tex.image?.width) setAspect(tex.image.width / tex.image.height);
          if (++loaded === Math.min(4, count)) onReady?.();
        },
        undefined,
        () => {}
      );
    }
  }
  if (!images.length) onReady?.();

  const depth = (count - 1) * SPACING;
  const mouse = { x: 0, y: 0 };
  const cam = { x: 0, y: 0, z: 6 };
  const onPointer = (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener('pointermove', onPointer, { passive: true });

  let raf = 0;
  let running = false;
  const start = performance.now();
  const tick = () => {
    raf = requestAnimationFrame(tick);
    const t = (performance.now() - start) / 1000;
    const p = Math.min(1, Math.max(0, getProgress()));
    const targetZ = 6 - p * (depth + 2);
    cam.z += (targetZ - cam.z) * 0.08;
    cam.x += (mouse.x * 0.45 - cam.x) * 0.04;
    cam.y += (-mouse.y * 0.3 - cam.y) * 0.04;
    camera.position.set(cam.x, cam.y, cam.z);
    camera.lookAt(cam.x * 0.25, cam.y * 0.25, cam.z - 10);

    for (const f of frames) {
      f.group.position.y = f.base.y + Math.sin(t * f.speed + f.phase) * 0.07;
      f.group.rotation.z = f.rotZ + Math.sin(t * f.speed * 0.7 + f.phase) * 0.02;
    }
    renderer.render(scene, camera);
  };
  const play = () => {
    if (running || document.hidden) return;
    running = true;
    raf = requestAnimationFrame(tick);
  };
  const pause = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : pause()), { threshold: 0 });
  io.observe(container);
  const onVisibility = () => (document.hidden ? pause() : play());
  document.addEventListener('visibilitychange', onVisibility);

  const ro = new ResizeObserver(() => {
    camera.aspect = width() / height();
    camera.updateProjectionMatrix();
    renderer.setSize(width(), height());
  });
  ro.observe(container);

  return () => {
    pause();
    io.disconnect();
    ro.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pointermove', onPointer);
    disposables.forEach((d) => d.dispose());
    renderer.dispose();
    renderer.domElement.remove();
  };
}
