import React, { useEffect, useRef } from 'react';

interface SphereParticle {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  spriteIdx: number; // 0: deep emerald, 1: bright emerald, 2: mint-white, 3: golden-amber, 4: ambient dim
  alpha: number;
  isLeaf: boolean;
  phase: number;
  mass: number;
}

interface RippleWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  strength: number;
}

interface LeafSphereCanvasProps {
  className?: string;
}

function createSphereSprite(
  coreColor: string,
  midColor: string,
  edgeColor: string,
  glowColor: string
): HTMLCanvasElement {
  const size = 28;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;

  const halo = ctx.createRadialGradient(cx, cy, 1.5, cx, cy, size * 0.48);
  halo.addColorStop(0, glowColor);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.48, 0, Math.PI * 2);
  ctx.fill();

  const body = ctx.createRadialGradient(cx - 2.2, cy - 2.4, 0.8, cx, cy, size * 0.30);
  body.addColorStop(0, coreColor);
  body.addColorStop(0.5, midColor);
  body.addColorStop(1, edgeColor);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.30, 0, Math.PI * 2);
  ctx.fill();

  return c;
}

const LeafSphereCanvas: React.FC<LeafSphereCanvasProps> = ({ className = '' }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const sprites = [
      // 0: Deep botanical emerald
      createSphereSprite('#6ee7b7', '#10b981', '#047857', 'rgba(16, 185, 129, 0.25)'),
      // 1: Luminous vibrant emerald
      createSphereSprite('#d1fae5', '#34d399', '#059669', 'rgba(52, 211, 153, 0.38)'),
      // 2: Crisp mint-white highlight (veins & rim)
      createSphereSprite('#ffffff', '#a7f3d0', '#10b981', 'rgba(167, 243, 208, 0.55)'),
      // 3: Warm sunlit amber accent
      createSphereSprite('#fef3c7', '#fbbf24', '#d97706', 'rgba(251, 191, 36, 0.48)'),
      // 4: Subtle background grid micro-sphere
      createSphereSprite('#34d399', '#065f46', '#022c22', 'rgba(16, 185, 129, 0.06)'),
    ];

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let particles: SphereParticle[] = [];
    const ripples: RippleWave[] = [];

    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      speed: 0,
      active: false,
      isTouch: false,
    };

    let hasPlayedIntro = false;

    const buildLeafMicroSpheres = () => {
      const shouldScatter = !hasPlayedIntro && !prefersReducedMotion;
      hasPlayedIntro = true;
      particles = [];
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const isMobile = width < 768;
      const isTablet = width >= 768 && width < 1024;

      // Very fine grid spacing so the leaf consists of thousands of ultra-tiny spheres
      const step = isMobile ? 2.5 : isTablet ? 2.8 : 3.0;
      const bgStep = isMobile ? 18 : 22;

      // Centered monumental leaf in upper-center stage above EKO 27 emblem
      const centerX = width * 0.5;
      const centerY = isMobile ? height * 0.33 : isTablet ? height * 0.35 : height * 0.36;
      const leafScale = isMobile
        ? Math.min(width * 0.39, height * 0.23)
        : isTablet
          ? Math.min(width * 0.30, height * 0.25)
          : Math.min(width * 0.23, height * 0.28);

      const angle = -0.52;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);

      const getScatteredStart = (homeX: number, homeY: number, isLeaf: boolean) => {
        if (!shouldScatter) {
          return { x: homeX, y: homeY, vx: 0, vy: 0 };
        }
        const theta = Math.random() * Math.PI * 2;
        const maxSpan = Math.max(width, height);
        const startDist = isLeaf
          ? maxSpan * (0.45 + Math.random() * 0.5)
          : maxSpan * (0.35 + Math.random() * 0.45);
        const sx = centerX + Math.cos(theta) * startDist;
        const sy = centerY + Math.sin(theta) * startDist;
        // Gentle tangential velocity so particles curve gracefully while converging
        const tangentSpeed = isLeaf ? (0.45 + Math.random() * 0.7) * (Math.random() > 0.5 ? 1 : -1) : 0;
        return {
          x: sx,
          y: sy,
          vx: -Math.sin(theta) * tangentSpeed,
          vy: Math.cos(theta) * tangentSpeed,
        };
      };

      // 1. Subtle ambient background micro-dots
      for (let gy = bgStep * 0.5; gy < height; gy += bgStep) {
        for (let gx = bgStep * 0.5; gx < width; gx += bgStep) {
          const dx = gx - centerX;
          const dy = gy - centerY;
          if (dx * dx + dy * dy < (leafScale * 1.15) * (leafScale * 1.15)) continue;
          const start = getScatteredStart(gx, gy, false);
          particles.push({
            homeX: gx,
            homeY: gy,
            x: start.x,
            y: start.y,
            vx: start.vx,
            vy: start.vy,
            radius: isMobile ? 0.75 : 0.85,
            spriteIdx: 4,
            alpha: 0.24,
            isLeaf: false,
            phase: (gx * 0.02 + gy * 0.02) % (Math.PI * 2),
            mass: 0.7,
          });
        }
      }

      // 2. High-density micro-sphere Botanical Leaf + Veins + Stem
      const bound = leafScale * 1.32;
      for (let py = centerY - bound; py <= centerY + bound; py += step) {
        for (let px = centerX - bound; px <= centerX + bound; px += step) {
          if (px < 0 || px > width || py < 0 || py > height) continue;

          const dx = (px - centerX) / leafScale;
          const dy = -(py - centerY) / leafScale;
          const u = dx * cosA - dy * sinA;
          const v = dx * sinA + dy * cosA;

          const midCurve = 0.045 * Math.sin(v * 2.1);
          const distFromMid = Math.abs(u - midCurve);

          // Stem (petiole)
          if (v >= -1.16 && v < -0.78) {
            const stemRadius = 0.036 * (1 - (v + 1.16) * 0.45);
            if (distFromMid <= stemRadius) {
              const start = getScatteredStart(px, py, true);
              particles.push({
                homeX: px,
                homeY: py,
                x: start.x,
                y: start.y,
                vx: start.vx,
                vy: start.vy,
                radius: isMobile ? 0.95 : 1.15,
                spriteIdx: distFromMid < stemRadius * 0.45 ? 2 : 1,
                alpha: 0.95,
                isLeaf: true,
                phase: (v + 1.2) * 3.0,
                mass: 0.95,
              });
            }
            continue;
          }

          if (v < -0.80 || v > 1.0) continue;
          const t = (v + 0.80) / 1.80;

          const halfWidth = 0.66 * Math.sin(Math.pow(t, 0.7) * Math.PI) * (1 - 0.14 * t);
          if (distFromMid > halfWidth) continue;

          const normEdge = distFromMid / Math.max(0.001, halfWidth);
          const isRim = normEdge > 0.88;
          const isCentralVein = distFromMid < 0.024 * (1 - t * 0.55);

          const veinCoord = t * 7.2 - Math.pow(distFromMid, 0.92) * 3.3;
          const veinWave = Math.abs(veinCoord - Math.round(veinCoord));
          const isLateralVein = !isCentralVein && normEdge < 0.87 && veinWave < 0.082 && t > 0.07 && t < 0.93;

          const isSunAccent = t > 0.65 && t < 0.79 && u > midCurve && normEdge > 0.58 && normEdge < 0.93;

          let spriteIdx = 0;
          let radius = isMobile ? 0.85 : 1.0;
          let alpha = 0.84;

          if (isSunAccent) {
            spriteIdx = 3;
            radius = isMobile ? 1.05 : 1.25;
            alpha = 0.96;
          } else if (isCentralVein || isRim) {
            spriteIdx = 2;
            radius = isMobile ? 1.08 : 1.28;
            alpha = 0.98;
          } else if (isLateralVein) {
            spriteIdx = 2;
            radius = isMobile ? 0.96 : 1.12;
            alpha = 0.9;
          } else if (normEdge > 0.56) {
            spriteIdx = 1;
            radius = isMobile ? 0.9 : 1.06;
            alpha = 0.88;
          } else {
            const checker = ((Math.round(px / step) + Math.round(py / step)) & 1) === 0;
            spriteIdx = checker ? 1 : 0;
            radius = checker ? (isMobile ? 0.84 : 0.98) : (isMobile ? 0.72 : 0.84);
            alpha = checker ? 0.82 : 0.65;
          }

          const start = getScatteredStart(px, py, true);
          particles.push({
            homeX: px,
            homeY: py,
            x: start.x,
            y: start.y,
            vx: start.vx,
            vy: start.vy,
            radius,
            spriteIdx,
            alpha,
            isLeaf: true,
            phase: (t * 4.5 + normEdge * 2.2) % (Math.PI * 2),
            mass: 0.7 + Math.random() * 0.5,
          });
        }
      }
    };

    buildLeafMicroSpheres();

    const updatePointer = (clientX: number, clientY: number, isTouch: boolean) => {
      const rect = canvas.getBoundingClientRect();
      const nx = clientX - rect.left;
      const ny = clientY - rect.top;

      if (nx < -80 || nx > rect.width + 80 || ny < -80 || ny > rect.height + 80) {
        pointer.active = false;
        return;
      }

      if (pointer.active) {
        const dvx = nx - pointer.x;
        const dvy = ny - pointer.y;
        pointer.vx = dvx;
        pointer.vy = dvy;
        pointer.speed = Math.min(48, Math.hypot(dvx, dvy));
      } else {
        pointer.vx = 0;
        pointer.vy = 0;
        pointer.speed = 8;
      }

      pointer.x = nx;
      pointer.y = ny;
      pointer.active = true;
      pointer.isTouch = isTouch;
    };

    const handlePointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY, e.pointerType === 'touch');
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const t = e.touches[0];
        updatePointer(t.clientX, t.clientY, true);
        if ((e.target as HTMLElement | null)?.closest('button, a, input, select')) return;
        const rect = canvas.getBoundingClientRect();
        const rx = t.clientX - rect.left;
        const ry = t.clientY - rect.top;
        if (rx >= 0 && rx <= rect.width && ry >= 0 && ry <= rect.height) {
          ripples.push({
            x: rx,
            y: ry,
            radius: 4,
            maxRadius: Math.min(width, height) * 0.58,
            strength: 18,
          });
        }
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const t = e.touches[0];
        updatePointer(t.clientX, t.clientY, true);
      }
    };

    const handlePointerEnd = () => {
      pointer.active = false;
      pointer.speed = 0;
    };

    const handleClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement | null)?.closest('button, a, input, select')) return;
      const rect = canvas.getBoundingClientRect();
      const rx = e.clientX - rect.left;
      const ry = e.clientY - rect.top;
      if (rx >= 0 && rx <= rect.width && ry >= 0 && ry <= rect.height) {
        ripples.push({
          x: rx,
          y: ry,
          radius: 6,
          maxRadius: Math.min(width, height) * 0.62,
          strength: 20,
        });
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handlePointerEnd, { passive: true });
    window.addEventListener('touchcancel', handlePointerEnd, { passive: true });
    window.addEventListener('click', handleClick, { passive: true });
    document.addEventListener('mouseleave', handlePointerEnd);

    const resizeObserver = new ResizeObserver(() => {
      const nextW = container.clientWidth || window.innerWidth;
      const nextH = container.clientHeight || window.innerHeight;
      if (Math.abs(nextW - width) > 2 || Math.abs(nextH - height) > 2) {
        buildLeafMicroSpheres();
      }
    });
    resizeObserver.observe(container);

    let animId = 0;
    let time = 0;
    let frameCount = 0;

    const render = () => {
      animId = requestAnimationFrame(render);
      time += 0.016;
      frameCount += 1;
      const introSettled = frameCount > 190;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#04070a';
      ctx.fillRect(0, 0, width, height);

      for (let k = ripples.length - 1; k >= 0; k--) {
        ripples[k].radius += width < 640 ? 4.5 : 6.5;
        ripples[k].strength *= 0.975;
        if (ripples[k].radius > ripples[k].maxRadius || ripples[k].strength < 0.35) {
          ripples.splice(k, 1);
        }
      }

      const baseRadius = width < 640 ? 115 : 155;
      const interactRadius = baseRadius + Math.min(45, pointer.speed * 1.1);
      const interactRadiusSq = interactRadius * interactRadius;

      const introBlend = Math.min(1, Math.max(0, (frameCount - 140) / 70));
      const spring = 0.0042 + introBlend * 0.021;
      const damping = 0.895 - introBlend * 0.01;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!prefersReducedMotion) {
          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const distSq = dx * dx + dy * dy;

            if (distSq < interactRadiusSq && distSq > 0.0001) {
              const dist = Math.sqrt(distSq);
              const falloff = 1 - dist / interactRadius;
              const smoothFalloff = falloff * falloff;

              const nx = dx / dist;
              const ny = dy / dist;

              const impulse = ((pointer.isTouch ? 13 : 10 + pointer.speed * 0.32) * smoothFalloff) / p.mass;
              const swirl = smoothFalloff * 2.1 * (p.phase > Math.PI ? 1 : -1);

              p.vx += nx * impulse - ny * swirl + pointer.vx * smoothFalloff * 0.22;
              p.vy += ny * impulse + nx * swirl + pointer.vy * smoothFalloff * 0.22;
            }
          }

          for (let rIdx = 0; rIdx < ripples.length; rIdx++) {
            const rip = ripples[rIdx];
            const rdx = p.x - rip.x;
            const rdy = p.y - rip.y;
            const rDist = Math.sqrt(rdx * rdx + rdy * rdy);
            const band = Math.abs(rDist - rip.radius);
            if (band < 34 && rDist > 0.1) {
              const waveForce = ((1 - band / 34) * rip.strength * 0.3) / p.mass;
              p.vx += (rdx / rDist) * waveForce;
              p.vy += (rdy / rDist) * waveForce;
            }
          }

          const hx = p.homeX - p.x;
          const hy = p.homeY - p.y;
          p.vx = (p.vx + hx * spring) * damping;
          p.vy = (p.vy + hy * spring) * damping;

          p.x += p.vx;
          p.y += p.vy;
        }

        const displacement = Math.abs(p.x - p.homeX) + Math.abs(p.y - p.homeY);
        const isDisplaced = displacement > 1.5;

        const breathe = prefersReducedMotion
          ? 1
          : p.isLeaf
            ? 1 + Math.sin(time * 1.45 + p.phase) * 0.09
            : 1;

        const r = isDisplaced
          ? Math.min(3.0, p.radius * (1.2 + Math.min(0.4, displacement * 0.012)))
          : p.radius * breathe;

        const sprite =
          introSettled && isDisplaced && displacement > 9 && p.spriteIdx !== 3
            ? sprites[2]
            : sprites[p.spriteIdx];

        ctx.globalAlpha = introSettled && isDisplaced ? Math.min(1, p.alpha + 0.25) : p.alpha;
        const dSize = r * 3.1;
        ctx.drawImage(sprite, p.x - dSize * 0.5, p.y - dSize * 0.5, dSize, dSize);
      }

      ctx.globalAlpha = 1;

      if (pointer.active && !prefersReducedMotion) {
        const spot = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          2,
          pointer.x,
          pointer.y,
          interactRadius * 0.95
        );
        spot.addColorStop(0, 'rgba(52, 211, 153, 0.22)');
        spot.addColorStop(0.5, 'rgba(16, 185, 129, 0.06)');
        spot.addColorStop(1, 'rgba(16, 185, 129, 0)');
        ctx.fillStyle = spot;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, interactRadius * 0.95, 0, Math.PI * 2);
        ctx.fill();

        if (!pointer.isTouch) {
          ctx.strokeStyle = 'rgba(167, 243, 208, 0.55)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(pointer.x - 8, pointer.y);
          ctx.lineTo(pointer.x + 8, pointer.y);
          ctx.moveTo(pointer.x, pointer.y - 8);
          ctx.lineTo(pointer.x, pointer.y + 8);
          ctx.stroke();
        }
      }

      for (let rIdx = 0; rIdx < ripples.length; rIdx++) {
        const rip = ripples[rIdx];
        const ringAlpha = Math.max(0, (1 - rip.radius / rip.maxRadius) * 0.35);
        ctx.strokeStyle = `rgba(110, 231, 183, ${ringAlpha})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      pointer.vx *= 0.65;
      pointer.vy *= 0.65;
      pointer.speed *= 0.85;
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handlePointerEnd);
      window.removeEventListener('touchcancel', handlePointerEnd);
      window.removeEventListener('click', handleClick);
      document.removeEventListener('mouseleave', handlePointerEnd);
    };
  }, []);

  return (
    <div ref={containerRef} className={`w-full h-full overflow-hidden ${className}`}>
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
};

export default LeafSphereCanvas;
