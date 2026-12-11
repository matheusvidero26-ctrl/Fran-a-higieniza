import { useEffect, useRef } from 'react';

/*
  Efeitos interativos do site da França Higieniza
  - CustomCursor: cursor próprio (ponto + anel) que solta bolhas de sabão ao mexer o mouse
  - HeroBubbles: bolhas de sabão em 3D no topo; o mouse empurra e estoura, o clique solta mais
  - useTilt: inclinação 3D da foto principal acompanhando o mouse
  - useReveal: elementos com data-reveal aparecem suavemente ao rolar a página
  Tudo respeita "reduzir movimento" do sistema; cursor e inclinação só em computador (mouse).
*/

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

type Bubble = {
  x: number; y: number; z: number; r: number; vx: number; vy: number;
  hue: number; wobble: number; life: number; popping: number;
};
type Spark = { x: number; y: number; vx: number; vy: number; life: number; r: number };

function drawBubble(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, hue: number, alpha: number, t: number) {
  // corpo transparente com borda iridescente (efeito de bolha de sabão)
  const body = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
  body.addColorStop(0, `hsla(${hue}, 90%, 97%, ${0.05 * alpha})`);
  body.addColorStop(0.72, `hsla(${hue + 10}, 85%, 82%, ${0.07 * alpha})`);
  body.addColorStop(0.92, `hsla(${hue + 25 + Math.sin(t) * 18}, 90%, 72%, ${0.38 * alpha})`);
  body.addColorStop(1, `hsla(${hue + 45}, 85%, 64%, ${0.5 * alpha})`);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.lineWidth = Math.max(0.8, r * 0.035);
  ctx.strokeStyle = `hsla(${hue + 10}, 70%, 50%, ${0.35 * alpha})`;
  ctx.stroke();
  // brilho principal (dá a sensação de volume)
  const glow = ctx.createRadialGradient(x - r * 0.38, y - r * 0.42, 0, x - r * 0.38, y - r * 0.42, r * 0.42);
  glow.addColorStop(0, `rgba(255,255,255,${0.95 * alpha})`);
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.beginPath();
  ctx.arc(x - r * 0.38, y - r * 0.42, r * 0.42, 0, Math.PI * 2);
  ctx.fillStyle = glow;
  ctx.fill();
  // reflexo menor embaixo
  ctx.beginPath();
  ctx.ellipse(x + r * 0.42, y + r * 0.5, r * 0.16, r * 0.07, -0.6, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(255,255,255,${0.55 * alpha})`;
  ctx.fill();
}

function setupCanvas(canvas: HTMLCanvasElement, w: number, h: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

export function CustomCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const trail = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!finePointer() || reducedMotion()) return;
    document.documentElement.classList.add('has-custom-cursor');
    const canvas = trail.current!;
    let ctx = setupCanvas(canvas, innerWidth, innerHeight);
    const onResize = () => { ctx = setupCanvas(canvas, innerWidth, innerHeight); };

    const mouse = { x: -100, y: -100 };
    const pos = { x: -100, y: -100 };
    const bubbles: { x: number; y: number; r: number; vy: number; vx: number; life: number; hue: number }[] = [];
    let last = { x: -100, y: -100 };
    let raf = 0;
    let visible = false;

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX; mouse.y = e.clientY;
      if (!visible) { visible = true; pos.x = mouse.x; pos.y = mouse.y; document.documentElement.classList.add('cursor-visible'); }
      const dist = Math.hypot(mouse.x - last.x, mouse.y - last.y);
      if (dist > 26 && bubbles.length < 40) {
        bubbles.push({ x: mouse.x, y: mouse.y, r: 3 + Math.random() * 6, vy: -0.4 - Math.random() * 0.6, vx: (Math.random() - 0.5) * 0.6, life: 1, hue: 195 + Math.random() * 40 });
        last = { x: mouse.x, y: mouse.y };
      }
      const target = (e.target as HTMLElement).closest('a, button, [role="button"]');
      document.documentElement.classList.toggle('cursor-hover', !!target);
    };
    const onDown = () => document.documentElement.classList.add('cursor-down');
    const onUp = () => document.documentElement.classList.remove('cursor-down');
    const onLeave = () => { visible = false; document.documentElement.classList.remove('cursor-visible'); };

    const loop = () => {
      pos.x += (mouse.x - pos.x) * 0.18;
      pos.y += (mouse.y - pos.y) * 0.18;
      if (dot.current) dot.current.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i]!;
        b.x += b.vx; b.y += b.vy; b.life -= 0.012;
        if (b.life <= 0) { bubbles.splice(i, 1); continue; }
        drawBubble(ctx, b.x, b.y, b.r * (1.15 - b.life * 0.15), b.hue, b.life, b.life * 6);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    addEventListener('pointermove', onMove, { passive: true });
    addEventListener('pointerdown', onDown);
    addEventListener('pointerup', onUp);
    addEventListener('resize', onResize);
    document.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('pointermove', onMove);
      removeEventListener('pointerdown', onDown);
      removeEventListener('pointerup', onUp);
      removeEventListener('resize', onResize);
      document.removeEventListener('pointerleave', onLeave);
      document.documentElement.classList.remove('has-custom-cursor', 'cursor-visible', 'cursor-hover', 'cursor-down');
    };
  }, []);

  return (
    <>
      <canvas ref={trail} className="cursor-trail" aria-hidden="true" />
      <div ref={ring} className="cursor-ring" aria-hidden="true" />
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
    </>
  );
}

export function HeroBubbles({ hostRef }: { hostRef: React.RefObject<HTMLElement | null> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas || reducedMotion()) return;

    let w = host.clientWidth;
    let h = host.clientHeight;
    let ctx = setupCanvas(canvas, w, h);
    const mobile = w < 700;
    const count = mobile ? 9 : 18;
    const bubbles: Bubble[] = [];
    const sparks: Spark[] = [];
    const mouse = { x: -999, y: -999, px: 0, py: 0 };

    const make = (x?: number, y?: number): Bubble => {
      const z = 0.35 + Math.random() * 0.65; // profundidade: perto = maior, mais rápida e mais nítida
      return {
        x: x ?? Math.random() * w,
        y: y ?? h + 40 + Math.random() * h * 0.6,
        z,
        r: (mobile ? 10 : 14) + z * (mobile ? 22 : 34) * Math.random() + z * 10,
        vx: (Math.random() - 0.5) * 0.3,
        vy: -(0.25 + z * 0.7),
        hue: 195 + Math.random() * 50,
        wobble: Math.random() * Math.PI * 2,
        life: 1,
        popping: 0,
      };
    };
    for (let i = 0; i < count; i++) {
      const b = make();
      b.y = Math.random() * h; // já começam espalhadas pela tela
      bubbles.push(b);
    }

    const pop = (b: Bubble) => {
      if (b.popping) return;
      b.popping = 1;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        sparks.push({ x: b.x + Math.cos(a) * b.r, y: b.y + Math.sin(a) * b.r, vx: Math.cos(a) * (1 + Math.random() * 2), vy: Math.sin(a) * (1 + Math.random() * 2), life: 1, r: 1.5 + Math.random() * 1.5 });
      }
    };

    const rel = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const onMove = (e: PointerEvent) => { const p = rel(e); mouse.x = p.x; mouse.y = p.y; };
    const onLeave = () => { mouse.x = -999; mouse.y = -999; };
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('a, button')) return;
      const p = rel(e);
      // estoura a bolha tocada (celular) ou solta novas bolhas (computador)
      const hit = bubbles.find((b) => !b.popping && Math.hypot(b.x - p.x, b.y - p.y) < b.r + 6);
      if (hit) pop(hit);
      else for (let i = 0; i < 4; i++) { const nb = make(p.x + (Math.random() - 0.5) * 30, p.y + (Math.random() - 0.5) * 30); nb.vy *= 1.4; bubbles.push(nb); }
    };
    const onResize = () => { w = host.clientWidth; h = host.clientHeight; ctx = setupCanvas(canvas, w, h); };

    let raf = 0;
    let running = true;
    let t = 0;
    const loop = () => {
      t += 0.016;
      ctx.clearRect(0, 0, w, h);
      // paralaxe: bolhas próximas se deslocam mais com o mouse (sensação de profundidade)
      const targetPx = mouse.x > -999 ? (mouse.x / w - 0.5) : 0;
      const targetPy = mouse.y > -999 ? (mouse.y / h - 0.5) : 0;
      mouse.px += (targetPx - mouse.px) * 0.05;
      mouse.py += (targetPy - mouse.py) * 0.05;

      bubbles.sort((a, b) => a.z - b.z);
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i]!;
        if (b.popping) {
          b.popping += 0.12;
          b.life -= 0.2;
          if (b.life <= 0) { bubbles.splice(i, 1); if (bubbles.length < count) bubbles.push(make()); continue; }
        }
        b.wobble += 0.02;
        b.x += b.vx + Math.sin(b.wobble) * 0.35 * b.z;
        b.y += b.vy;
        const dx = b.x - mouse.x;
        const dy = b.y - mouse.y;
        const d = Math.hypot(dx, dy);
        if (d < b.r + 10 && !b.popping) pop(b);
        else if (d < b.r + 90) { b.x += (dx / d) * 1.4 * b.z; b.y += (dy / d) * 1.4 * b.z; }
        if (b.y < -b.r * 2) { bubbles.splice(i, 1); if (bubbles.length < count) bubbles.push(make()); continue; }
        const ox = -mouse.px * 40 * b.z;
        const oy = -mouse.py * 30 * b.z;
        const sx = 1 + Math.sin(b.wobble * 2) * 0.03;
        ctx.save();
        ctx.translate(b.x + ox, b.y + oy);
        ctx.scale(sx * (1 + (b.popping ? b.popping * 0.4 : 0)), 2 - sx);
        drawBubble(ctx, 0, 0, b.r, b.hue, (0.45 + b.z * 0.55) * b.life, t + b.wobble);
        ctx.restore();
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]!;
        s.x += s.vx; s.y += s.vy; s.vy += 0.04; s.life -= 0.04;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * s.life, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(120, 170, 255, ${s.life * 0.8})`;
        ctx.fill();
      }
      if (running) raf = requestAnimationFrame(loop);
    };

    // só anima quando o topo está visível (economiza bateria)
    const io = new IntersectionObserver(([entry]) => {
      const vis = !!entry?.isIntersecting;
      if (vis && !running) { running = true; raf = requestAnimationFrame(loop); }
      if (!vis) { running = false; cancelAnimationFrame(raf); }
    });
    io.observe(host);
    raf = requestAnimationFrame(loop);

    host.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener('pointerleave', onLeave);
    host.addEventListener('pointerdown', onDown);
    addEventListener('resize', onResize);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      host.removeEventListener('pointerdown', onDown);
      removeEventListener('resize', onResize);
    };
  }, [hostRef]);

  return <canvas ref={canvasRef} className="hero-bubbles" aria-hidden="true" />;
}

export function useTilt(ref: React.RefObject<HTMLElement | null>, max = 9) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !finePointer() || reducedMotion()) return;
    let raf = 0;
    const cur = { x: 0, y: 0 };
    const tgt = { x: 0, y: 0 };
    const zone = el.closest('section') ?? el;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tgt.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      tgt.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
    };
    const onLeave = () => { tgt.x = 0; tgt.y = 0; };
    const loop = () => {
      cur.x += (tgt.x - cur.x) * 0.08;
      cur.y += (tgt.y - cur.y) * 0.08;
      el.style.setProperty('--ry', `${(cur.x * max).toFixed(2)}deg`);
      el.style.setProperty('--rx', `${(-cur.y * max).toFixed(2)}deg`);
      el.style.setProperty('--mx', cur.x.toFixed(3));
      el.style.setProperty('--my', cur.y.toFixed(3));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    el.classList.add('is-tilting');
    zone.addEventListener('pointermove', onMove as EventListener, { passive: true });
    zone.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      el.classList.remove('is-tilting');
      zone.removeEventListener('pointermove', onMove as EventListener);
      zone.removeEventListener('pointerleave', onLeave);
    };
  }, [ref, max]);
}

export function useReveal() {
  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (reducedMotion() || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    document.documentElement.classList.add('reveal-ready');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}
