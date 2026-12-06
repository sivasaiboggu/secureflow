import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/* The scroll film: one pinned stage where scrolling flies the camera
   across the yard bench, the blinds part to open the scene, and an audit
   trail draws itself along the bottom, stop by stop. Scan, sort, tag.
   One scroll value drives everything: camera, seal, pages, stamp, blinds,
   route, and chapters. Nothing here moves with time except the seal's
   slow breathing while the stage is on screen. */

gsap.registerPlugin(ScrollTrigger);

const CHAPTERS = [
  {
    title: 'Scan',
    body: 'Seven scanners check your accounts against CIS, NIST, PCI DSS, HIPAA and GDPR, and write down everything they find.',
    window: [0.06, 0.36] as const,
  },
  {
    title: 'Sort',
    body: 'The worst findings come first, each with a clear next step, so the morning starts with the one thing that matters most.',
    window: [0.36, 0.66] as const,
  },
  {
    title: 'Stamp',
    body: 'When a fix is in, the finding is stamped closed. What is fixed stays fixed, and the record shows who called it.',
    window: [0.66, 1.0] as const,
  },
];

const STOPS = [
  { label: '01 Scan', at: 0.18 },
  { label: '02 Sort', at: 0.5 },
  { label: '03 Stamp', at: 0.82 },
];

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* Camera keyframes: [progress, x, y, z, target x, target y, target z]. */
const CAMERA_KEYS = [
  [0, 0, 1.9, 8.2, 0, 0, 0],
  [0.3, 0.2, 1.3, 5.6, 0, 0.4, 0],
  [0.58, 1.9, 1.0, 4.8, 0.8, -0.2, 0],
  [1, 1.0, 1.7, 4.6, 0.4, -0.25, 0],
] as const;

function cameraAt(p: number): [number, number, number, number, number, number] {
  let i = 0;
  while (i < CAMERA_KEYS.length - 2 && p > CAMERA_KEYS[i + 1][0]) i++;
  const a = CAMERA_KEYS[i];
  const b = CAMERA_KEYS[i + 1];
  const t = smooth(clamp01((p - a[0]) / (b[0] - a[0] || 1)));
  return [
    lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t),
    lerp(a[4], b[4], t), lerp(a[5], b[5], t), lerp(a[6], b[6], t),
  ];
}

/* Seal keyframes: [progress, x, y, z, rotation x, rotation y]. */
const SEAL_KEYS = [
  [0, 0, 1.05, 0, 0.35, 0],
  [0.3, 0, 0.95, 0, 0.5, 0.5],
  [0.58, 0.55, 0.7, 0.1, 0.35, 0.15],
  [0.85, 0.6, 0.08, 0.1, 0.12, 0],
  [1, -0.9, 0.5, -0.5, 0.3, 0.6],
] as const;

function sealAt(p: number): [number, number, number, number, number] {
  let i = 0;
  while (i < SEAL_KEYS.length - 2 && p > SEAL_KEYS[i + 1][0]) i++;
  const a = SEAL_KEYS[i];
  const b = SEAL_KEYS[i + 1];
  const t = smooth(clamp01((p - a[0]) / (b[0] - a[0] || 1)));
  return [
    lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t),
    lerp(a[4], b[4], t), lerp(a[5], b[5], t),
  ];
}

function stampTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 160);
    ctx.strokeStyle = '#7a5200';
    ctx.lineWidth = 7;
    ctx.strokeRect(14, 14, 228, 132);
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 28, 200, 104);
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(88, 82);
    ctx.lineTo(114, 108);
    ctx.lineTo(172, 52);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  return texture;
}

export function ScrollSeal() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const blindTopRef = useRef<HTMLDivElement | null>(null);
  const blindBottomRef = useRef<HTMLDivElement | null>(null);
  const routeDrawRef = useRef<SVGPathElement | null>(null);
  const routeTrackRef = useRef<SVGPathElement | null>(null);
  const stopRefs = useRef<(SVGCircleElement | null)[]>([]);
  const labelRefs = useRef<(SVGTextElement | null)[]>([]);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* The route: measure the path once, place the stops on it, draw it
       with a dash offset. The track and the draw share one path. */
    const routePath = routeDrawRef.current;
    const routeLength = routePath ? routePath.getTotalLength() : 0;
    if (routePath) {
      routePath.style.strokeDasharray = `${routeLength}`;
      routePath.style.strokeDashoffset = `${routeLength}`;
      STOPS.forEach((stop, index) => {
        const point = routePath.getPointAtLength(routeLength * stop.at);
        const circle = stopRefs.current[index];
        const label = labelRefs.current[index];
        if (circle) {
          circle.setAttribute('cx', `${point.x}`);
          circle.setAttribute('cy', `${point.y}`);
        }
        if (label) {
          label.setAttribute('x', `${point.x}`);
          label.setAttribute('y', `${point.y + 30}`);
        }
      });
    }

    /* The bench tableau: stone bench, white case file with two pages that
       fan, the yellow seal above it, blind slats behind, and a tag mark
       that appears on the file when the seal presses down. */
    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.PerspectiveCamera | null = null;
    let seal: THREE.Group | null = null;
    let pageA: THREE.Mesh | null = null;
    let pageB: THREE.Mesh | null = null;
    let stamp: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial> | null = null;
    const disposables: { dispose(): void }[] = [];
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(38, 1, 0.1, 20);
      scene.add(new THREE.AmbientLight(0xffffff, 0.9));
      const key = new THREE.DirectionalLight(0xffffff, 1.4);
      key.position.set(2.5, 3, 2.5);
      scene.add(key);
      const fill = new THREE.DirectionalLight(0xffffff, 0.4);
      fill.position.set(-3, 1.5, 2);
      scene.add(fill);

      const tag = new THREE.MeshStandardMaterial({ color: 0xf2b705, roughness: 0.45, metalness: 0.05 });
      const stone = new THREE.MeshStandardMaterial({ color: 0xe4e0d3, roughness: 0.8, metalness: 0 });
      const paper = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, metalness: 0 });
      const slat = new THREE.MeshStandardMaterial({ color: 0xc9c4b4, roughness: 0.85, metalness: 0 });
      disposables.push(tag, stone, paper, slat);

      const bench = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.16, 4.6), stone);
      bench.position.set(0, -0.56, 0);
      scene.add(bench);
      disposables.push(bench.geometry);

      const file = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 1.9), paper);
      file.position.set(0.6, -0.44, 0.1);
      file.rotation.y = -0.12;
      scene.add(file);
      disposables.push(file.geometry);

      pageA = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.02, 1.7), paper);
      pageA.position.set(0.05, -0.4, 0.1);
      pageA.rotation.y = -0.12;
      scene.add(pageA);
      disposables.push(pageA.geometry);
      pageB = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.02, 1.7), paper);
      pageB.position.set(1.15, -0.4, 0.1);
      pageB.rotation.y = -0.12;
      scene.add(pageB);
      disposables.push(pageB.geometry);

      for (let i = 0; i < 4; i++) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(7, 0.16, 0.3), slat);
        bar.position.set(0, 0.9 + i * 0.55, -1.4);
        scene.add(bar);
        disposables.push(bar.geometry);
      }

      seal = new THREE.Group();
      const head = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.08, 0.3, 64), tag);
      const face = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.34, 48), paper);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.14, 0.045, 16, 96), stone);
      ring.rotation.x = Math.PI / 2;
      seal.add(head, face, ring);
      seal.rotation.x = 0.35;
      scene.add(seal);
      disposables.push(head.geometry, face.geometry, ring.geometry);

      const stampMaterial = new THREE.MeshBasicMaterial({
        map: stampTexture(), transparent: true, opacity: 0, depthWrite: false,
      });
      disposables.push(stampMaterial, stampMaterial.map as THREE.Texture);
      stamp = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.72), stampMaterial);
      stamp.rotation.x = -Math.PI / 2;
      stamp.rotation.z = -0.12;
      /* The stamp sits just above the fanned pages, not under them. */
      stamp.position.set(0.6, -0.37, 0.1);
      scene.add(stamp);
      disposables.push(stamp.geometry);
    } catch {
      setFailed(true);
    }

    const sizeCanvas = () => {
      if (!renderer || !camera) return;
      const box = canvas.parentElement?.getBoundingClientRect();
      if (!box) return;
      const width = Math.max(1, box.width);
      const height = Math.max(1, box.height);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    sizeCanvas();
    const resizer = new ResizeObserver(sizeCanvas);
    if (canvas.parentElement) resizer.observe(canvas.parentElement);

    let progress = 0;
    let breathe = 0;

    /* One function of progress writes every moving part. */
    const applyProgress = (p: number) => {
      progress = p;
      const [cx, cy, cz, tx, ty, tz] = cameraAt(p);
      if (camera) {
        camera.position.set(cx, cy, cz);
        camera.lookAt(tx, ty, tz);
      }
      const [sx, sy, sz, rx, ry] = sealAt(p);
      if (seal) {
        seal.position.set(sx, sy, sz);
        seal.rotation.x = rx;
        seal.rotation.y = ry;
        seal.scale.setScalar(1 + breathe);
      }
      const fan = smooth(clamp01((p - 0.4) / 0.25)) * 0.22;
      if (pageA) pageA.rotation.y = -0.12 - fan;
      if (pageB) pageB.rotation.y = -0.12 + fan;
      if (stamp) stamp.material.opacity = smooth(clamp01((p - 0.82) / 0.13));
      /* The blinds part across the first stretch of the film. */
      const part = smooth(clamp01(p / 0.12));
      if (blindTopRef.current) blindTopRef.current.style.transform = `translateY(${-101 * part}%)`;
      if (blindBottomRef.current) blindBottomRef.current.style.transform = `translateY(${101 * part}%)`;
      /* The route draws itself across the whole film. */
      if (routeDrawRef.current) routeDrawRef.current.style.strokeDashoffset = `${routeLength * (1 - p)}`;
      STOPS.forEach((stop, index) => {
        const lit = p >= stop.at;
        stopRefs.current[index]?.classList.toggle('film-route-stop-lit', lit);
        labelRefs.current[index]?.classList.toggle('film-route-label-lit', lit);
      });
      /* Chapters fade in and out of their own windows. */
      if (!reduced) {
        chapterRefs.current.forEach((el, index) => {
          if (!el) return;
          const [start, end] = CHAPTERS[index].window;
          const fadeIn = smooth(clamp01((p - start) / 0.06));
          const fadeOut = 1 - smooth(clamp01((p - (end - 0.06)) / 0.06));
          el.style.opacity = `${Math.min(fadeIn, fadeOut)}`;
        });
      }
      if (renderer && scene && camera) renderer.render(scene, camera);
    };

    let visible = true;
    let raf = 0;
    let start = 0;
    const observer = new IntersectionObserver(entries => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible && !reduced && renderer) {
        cancelAnimationFrame(raf);
        start = performance.now();
        raf = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(raf);
      }
    });
    observer.observe(canvas);
    const tick = (now: number) => {
      if (!visible) return;
      breathe = Math.sin((now - start) / 1000 * 0.6) * 0.018;
      applyProgress(progress);
      raf = requestAnimationFrame(tick);
    };
    if (!reduced && renderer) raf = requestAnimationFrame(tick);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top bottom',
        /* The film reaches its end state while the stage is still pinned,
           so the stamped file holds on screen before the stage climbs off. */
        end: 'bottom 40%',
        scrub: true,
        onUpdate: self => {
          if (reduced || !renderer) applyProgress(self.progress);
          else progress = self.progress;
        },
      });
      ScrollTrigger.refresh();
    }, section);
    applyProgress(ScrollTrigger.getAll().find(t => t.trigger === section)?.progress ?? 0);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      resizer.disconnect();
      ctx.revert();
      disposables.forEach(item => item.dispose());
      renderer?.dispose();
    };
  }, []);

  return <section ref={sectionRef} className="scroll-seal" aria-label="How a finding moves through SecureFlow">
    <div className="scroll-seal-stage">
      {failed
        ? <div className="seal-fallback" aria-hidden="true"><span /></div>
        : <canvas ref={canvasRef} className="scroll-seal-canvas" aria-hidden="true" />}
      <div className="film-blinds" aria-hidden="true">
        <div className="film-blind film-blind-top" ref={blindTopRef} />
        <div className="film-blind film-blind-bottom" ref={blindBottomRef} />
      </div>
      <div className="film-route" aria-hidden="true">
        <svg viewBox="0 0 600 60">
          <path ref={routeTrackRef} className="film-route-track" d="M24 30 C 140 12, 260 48, 300 30 S 460 12, 576 30" />
          <path ref={routeDrawRef} className="film-route-draw" d="M24 30 C 140 12, 260 48, 300 30 S 460 12, 576 30" />
          {STOPS.map((stop, index) => <g key={stop.label}>
            <circle ref={el => { stopRefs.current[index] = el; }} className="film-route-stop" r="6" />
            <text ref={el => { labelRefs.current[index] = el; }} className="film-route-label" textAnchor="middle">{stop.label}</text>
          </g>)}
        </svg>
      </div>
    </div>
    <div className="scroll-seal-chapters">
      {CHAPTERS.map((chapter, index) => <article key={chapter.title} className="scroll-seal-chapter"
        ref={el => { chapterRefs.current[index] = el; }}>
        <p className="chapter-number">Step {index + 1} of 3</p>
        <h3>{chapter.title}</h3>
        <p className="muted">{chapter.body}</p>
      </article>)}
    </div>
  </section>;
}
