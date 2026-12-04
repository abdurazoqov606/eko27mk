import React, { useEffect, useRef } from 'react';

interface SphereParticle {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  startX: number;
  startY: number;
  ctrlX: number;
  ctrlY: number;
  introDelay: number;
  introDuration: number;
  anatomyOrder: number;
  radius: number;
  spriteIdx: number; // 0: deep olive-lime, 1: electric lime #C6F432, 2: pure white #FFFFFF, 3: sunlit lime-white, 4: ambient dim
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

function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function easeOutQuint(t: number): number {
  return 1 - Math.pow(1 - t, 5);
}

function easeOutBackSoft(t: number): number {
  const c1 = 1.05;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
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

    // 60% Midnight Black (#0B0B0C) / 30% Pure White (#FFFFFF) / 10% Lime Green (#C6F432)
    const sprites = [
      // 0: Deep botanical olive-lime
      createSphereSprite('#bef264', '#84cc16', '#3f6212', 'rgba(132, 204, 22, 0.24)'),
      // 1: Electric Lime Green (#C6F432)
      createSphereSprite('#f7fee7', '#c6f432', '#65a30d', 'rgba(198, 244, 50, 0.42)'),
      // 2: Crisp Pure White (#FFFFFF) veins & edge highlights
      createSphereSprite('#ffffff', '#f7fee7', '#c6f432', 'rgba(255, 255, 255, 0.56)'),
      // 3: Bright Sunlit Lime-White spark
      createSphereSprite('#ffffff', '#d9f99d', '#c6f432', 'rgba(198, 244, 50, 0.54)'),
      // 4: Subtle background drifting lime micro-sphere
      createSphereSprite('#d9f99d', '#65a30d', '#1a2e05', 'rgba(198, 244, 50, 0.12)'),
    ];

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let particles: SphereParticle[] = [];
    const ripples: RippleWave[] = [];

    let leafCenterX = width * 0.5;
    let leafCenterY = height * 0.32;
    let currentLeafScale = Math.min(width * 0.24, height * 0.26);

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
      const playShowreel = !hasPlayedIntro && !prefersReducedMotion;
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

      const step = isMobile ? 2.5 : isTablet ? 2.8 : 3.0;
      const bgStep = isMobile ? 20 : 24;

      const centerX = width * 0.5;
      const centerY = isMobile ? height * 0.30 : isTablet ? height * 0.33 : height * 0.34;
      const leafScale = isMobile
        ? Math.min(width * 0.36, height * 0.21)
        : isTablet
          ? Math.min(width * 0.29, height * 0.24)
          : Math.min(width * 0.22, height * 0.27);

      leafCenterX = centerX;
      leafCenterY = centerY;
      currentLeafScale = leafScale;

      const angle = -0.52;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const maxSpan = Math.max(width, height);

      const makeIntroTrajectory = (
        homeX: number,
        homeY: number,
        isLeaf: boolean,
        anatomyOrder: number,
        priorityBoost: number
      ) => {
        if (!playShowreel) {
          return {
            startX: homeX,
            startY: homeY,
            ctrlX: homeX,
            ctrlY: homeY,
            introDelay: 0,
            introDuration: 0,
          };
        }

        const angleToHome = Math.atan2(homeY - centerY, homeX - centerX);
        const spiralOffset = (isLeaf ? 1.35 : 0.6) * (anatomyOrder % 0.5 > 0.25 ? 1 : -1) + (Math.random() - 0.5) * 0.9;
        const launchTheta = angleToHome + spiralOffset;
        const launchRadius = isLeaf
          ? maxSpan * (0.48 + Math.random() * 0.42)
          : maxSpan * (0.40 + Math.random() * 0.38);

        const startX = centerX + Math.cos(launchTheta) * launchRadius;
        const startY = centerY + Math.sin(launchTheta) * launchRadius;

        const midAngle = (launchTheta + angleToHome) * 0.5 + (isLeaf ? 0.55 : 0.25);
        const ctrlRadius = launchRadius * 0.48;
        const ctrlX = centerX + Math.cos(midAngle) * ctrlRadius;
        const ctrlY = centerY + Math.sin(midAngle) * ctrlRadius;

        const baseDelay = isLeaf
          ? Math.max(0.06, anatomyOrder * 0.68 - priorityBoost * 0.22 + Math.random() * 0.16)
          : 0.45 + Math.random() * 0.55;
        const introDuration = isLeaf ? 1.15 + Math.random() * 0.32 : 1.05 + Math.random() * 0.35;

        return {
          startX,
          startY,
          ctrlX,
          ctrlY,
          introDelay: baseDelay,
          introDuration,
        };
      };

      // 1. Subtle ambient background floating micro-dots
      for (let gy = bgStep * 0.5; gy < height; gy += bgStep) {
        for (let gx = bgStep * 0.5; gx < width; gx += bgStep) {
          const dx = gx - centerX;
          const dy = gy - centerY;
          if (dx * dx + dy * dy < (leafScale * 1.15) * (leafScale * 1.15)) continue;
          const traj = makeIntroTrajectory(gx, gy, false, 0.7, 0);
          particles.push({
            homeX: gx,
            homeY: gy,
            x: traj.startX,
            y: traj.startY,
            vx: 0,
            vy: 0,
            startX: traj.startX,
            startY: traj.startY,
            ctrlX: traj.ctrlX,
            ctrlY: traj.ctrlY,
            introDelay: traj.introDelay,
            introDuration: traj.introDuration,
            anatomyOrder: 0.5,
            radius: isMobile ? 0.8 : 0.9,
            spriteIdx: 4,
            alpha: 0.32,
            isLeaf: false,
            phase: (gx * 0.024 + gy * 0.019) % (Math.PI * 2),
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
              const anatomyOrder = Math.max(0, (v + 1.16) / 2.16);
              const traj = makeIntroTrajectory(px, py, true, anatomyOrder, 0.9);
              particles.push({
                homeX: px,
                homeY: py,
                x: traj.startX,
                y: traj.startY,
                vx: 0,
                vy: 0,
                startX: traj.startX,
                startY: traj.startY,
                ctrlX: traj.ctrlX,
                ctrlY: traj.ctrlY,
                introDelay: traj.introDelay,
                introDuration: traj.introDuration,
                anatomyOrder,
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
          let priorityBoost = 0.15;

          if (isSunAccent) {
            spriteIdx = 3;
            radius = isMobile ? 1.05 : 1.25;
            alpha = 0.96;
            priorityBoost = 0.1;
          } else if (isCentralVein) {
            spriteIdx = 2;
            radius = isMobile ? 1.08 : 1.28;
            alpha = 0.98;
            priorityBoost = 0.95;
          } else if (isRim) {
            spriteIdx = 2;
            radius = isMobile ? 1.08 : 1.28;
            alpha = 0.98;
            priorityBoost = 0.25;
          } else if (isLateralVein) {
            spriteIdx = 2;
            radius = isMobile ? 0.96 : 1.12;
            alpha = 0.9;
            priorityBoost = 0.7;
          } else if (normEdge > 0.56) {
            spriteIdx = 1;
            radius = isMobile ? 0.9 : 1.06;
            alpha = 0.88;
            priorityBoost = 0.2;
          } else {
            const checker = ((Math.round(px / step) + Math.round(py / step)) & 1) === 0;
            spriteIdx = checker ? 1 : 0;
            radius = checker ? (isMobile ? 0.84 : 0.98) : (isMobile ? 0.72 : 0.84);
            alpha = checker ? 0.82 : 0.65;
          }

          const anatomyOrder = Math.min(1, t * 0.78 + normEdge * 0.22);
          const traj = makeIntroTrajectory(px, py, true, anatomyOrder, priorityBoost);
          particles.push({
            homeX: px,
            homeY: py,
            x: traj.startX,
            y: traj.startY,
            vx: 0,
            vy: 0,
            startX: traj.startX,
            startY: traj.startY,
            ctrlX: traj.ctrlX,
            ctrlY: traj.ctrlY,
            introDelay: traj.introDelay,
            introDuration: traj.introDuration,
            anatomyOrder,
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
            strength: 16,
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
          strength: 18,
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
    const startPerf = performance.now();
    const INTRO_DURATION_SEC = prefersReducedMotion ? 0 : 2.35;
    let pulseShockwaveTriggered = false;

    const renderAnimatedFlutedBackdrop = (elapsedSec: number) => {
      // Base Midnight Black #0B0B0C
      ctx.fillStyle = '#0B0B0C';
      ctx.fillRect(0, 0, width, height);

      // Gentle drifting radiant Lime-Green core glow behind lower-center / stage
      const driftX = prefersReducedMotion ? 0 : Math.sin(elapsedSec * 0.35) * (width * 0.05);
      const driftY = prefersReducedMotion ? 0 : Math.cos(elapsedSec * 0.28) * (height * 0.025);
      const auraX = width * 0.5 + driftX;
      const auraY = height * 0.72 + driftY;
      const auraRadius = Math.max(width, height) * 0.68;

      const baseGlow = ctx.createRadialGradient(auraX, auraY, 12, auraX, auraY, auraRadius);
      baseGlow.addColorStop(0, 'rgba(198, 244, 50, 0.24)');
      baseGlow.addColorStop(0.35, 'rgba(132, 204, 22, 0.12)');
      baseGlow.addColorStop(0.68, 'rgba(63, 98, 20, 0.05)');
      baseGlow.addColorStop(1, 'rgba(11, 11, 12, 0)');
      ctx.fillStyle = baseGlow;
      ctx.fillRect(0, 0, width, height);

      // Continuously undulating vertical fluted Lime-Green light curtains (matching reference photo_1)
      const colStep = width < 768 ? 7 : 8;
      const colWidth = colStep * 0.56;
      const curtainTop = height * 0.14;

      for (let x = 0; x < width; x += colStep) {
        const distNorm = Math.abs(x - auraX) / (width * 0.55);
        const horizontalEnvelope = Math.max(0, 1 - distNorm * distNorm);
        if (horizontalEnvelope <= 0.02) continue;

        const waveA = 0.5 + 0.5 * Math.sin(x * 0.028 + (prefersReducedMotion ? 0 : elapsedSec * 0.65));
        const waveB = 0.5 + 0.5 * Math.cos(x * 0.015 - (prefersReducedMotion ? 0 : elapsedSec * 0.42));
        const columnPower = horizontalEnvelope * (0.35 + 0.65 * waveA * waveB);

        const colGrad = ctx.createLinearGradient(x, curtainTop, x, height);
        colGrad.addColorStop(0, 'rgba(198, 244, 50, 0)');
        colGrad.addColorStop(0.45, `rgba(198, 244, 50, ${(0.075 * columnPower).toFixed(4)})`);
        colGrad.addColorStop(0.78, `rgba(198, 244, 50, ${(0.155 * columnPower).toFixed(4)})`);
        colGrad.addColorStop(1, `rgba(132, 204, 22, ${(0.04 * columnPower).toFixed(4)})`);

        ctx.fillStyle = colGrad;
        ctx.fillRect(x, curtainTop, colWidth, height - curtainTop);
      }
    };

    const render = (now: number) => {
      animId = requestAnimationFrame(render);
      const elapsedSec = (now - startPerf) * 0.001;
      time += 0.015;

      const inShowreel = elapsedSec < INTRO_DURATION_SEC;

      if (!prefersReducedMotion && !pulseShockwaveTriggered && elapsedSec >= 1.85) {
        pulseShockwaveTriggered = true;
        ripples.push({
          x: leafCenterX,
          y: leafCenterY,
          radius: currentLeafScale * 0.2,
          maxRadius: Math.min(width, height) * 0.68,
          strength: 9,
        });
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderAnimatedFlutedBackdrop(elapsedSec);

      // Showreel Beat 1: Precision orbital reticle + genesis ignition glow (fades out cleanly by 2.5s)
      if (!prefersReducedMotion && elapsedSec < 2.6) {
        const arcLife = Math.min(1, elapsedSec / 0.45) * (1 - Math.max(0, (elapsedSec - 1.5) / 1.05));
        if (arcLife > 0.01) {
          ctx.save();
          const seedExpand = easeOutExpo(Math.min(1, elapsedSec / 0.85));
          const seedR = currentLeafScale * (0.55 + seedExpand * 1.15);
          const seedGrad = ctx.createRadialGradient(
            leafCenterX,
            leafCenterY,
            2,
            leafCenterX,
            leafCenterY,
            seedR
          );
          seedGrad.addColorStop(0, `rgba(198, 244, 50, ${0.28 * arcLife})`);
          seedGrad.addColorStop(0.45, `rgba(132, 204, 22, ${0.12 * arcLife})`);
          seedGrad.addColorStop(1, 'rgba(11, 11, 12, 0)');
          ctx.fillStyle = seedGrad;
          ctx.beginPath();
          ctx.arc(leafCenterX, leafCenterY, seedR, 0, Math.PI * 2);
          ctx.fill();

          const lineSpan = easeOutExpo(Math.min(1, elapsedSec / 0.7)) * Math.min(width * 0.42, currentLeafScale * 2.1);
          const lineAlpha = 0.42 * (1 - Math.max(0, (elapsedSec - 0.9) / 0.9));
          if (lineAlpha > 0.01) {
            const hGrad = ctx.createLinearGradient(
              leafCenterX - lineSpan,
              leafCenterY,
              leafCenterX + lineSpan,
              leafCenterY
            );
            hGrad.addColorStop(0, 'rgba(198, 244, 50, 0)');
            hGrad.addColorStop(0.5, `rgba(255, 255, 255, ${lineAlpha})`);
            hGrad.addColorStop(1, 'rgba(198, 244, 50, 0)');
            ctx.strokeStyle = hGrad;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(leafCenterX - lineSpan, leafCenterY);
            ctx.lineTo(leafCenterX + lineSpan, leafCenterY);
            ctx.stroke();
          }

          const rot1 = elapsedSec * 0.85;
          const rot2 = -elapsedSec * 0.65;
          const rOuter = currentLeafScale * (1.22 + (1 - seedExpand) * 0.25);
          const rInner = currentLeafScale * (0.86 + (1 - seedExpand) * 0.18);

          ctx.strokeStyle = `rgba(198, 244, 50, ${0.35 * arcLife})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(leafCenterX, leafCenterY, rOuter, rot1, rot1 + Math.PI * 0.65);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(leafCenterX, leafCenterY, rOuter, rot1 + Math.PI, rot1 + Math.PI * 1.65);
          ctx.stroke();

          ctx.strokeStyle = `rgba(255, 255, 255, ${0.26 * arcLife})`;
          ctx.setLineDash([4, 6]);
          ctx.beginPath();
          ctx.arc(leafCenterX, leafCenterY, rInner, rot2, rot2 + Math.PI * 1.15);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }
      }

      for (let k = ripples.length - 1; k >= 0; k--) {
        ripples[k].radius += width < 640 ? 4.5 : 6.2;
        ripples[k].strength *= 0.974;
        if (ripples[k].radius > ripples[k].maxRadius || ripples[k].strength < 0.35) {
          ripples.splice(k, 1);
        }
      }

      const baseRadius = width < 640 ? 115 : 155;
      const interactRadius = baseRadius + Math.min(45, pointer.speed * 1.1);
      const interactRadiusSq = interactRadius * interactRadius;

      const spring = 0.024;
      const damping = 0.885;
      const shimmerWavePos = (elapsedSec - 1.75) / 0.95;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        const prevX = p.x;
        const prevY = p.y;
        let introAlphaMult = 1;
        let inFlightStreak = false;

        if (!prefersReducedMotion && inShowreel) {
          const localTime = Math.max(0, elapsedSec - p.introDelay);
          const rawT = Math.min(1, localTime / Math.max(0.01, p.introDuration));

          if (rawT <= 0) {
            p.x = p.startX;
            p.y = p.startY;
            introAlphaMult = 0;
          } else if (rawT < 1) {
            const eased = easeOutBackSoft(easeOutQuint(rawT));
            const inv = 1 - eased;
            const nextX =
              inv * inv * p.startX +
              2 * inv * eased * p.ctrlX +
              eased * eased * p.homeX;
            const nextY =
              inv * inv * p.startY +
              2 * inv * eased * p.ctrlY +
              eased * eased * p.homeY;

            p.vx = nextX - prevX;
            p.vy = nextY - prevY;
            p.x = nextX;
            p.y = nextY;

            introAlphaMult = Math.min(1, rawT * 2.4);
            inFlightStreak = p.isLeaf && rawT > 0.08 && rawT < 0.9 && (i % 3 === 0 || p.spriteIdx >= 2);
          } else {
            p.x = p.homeX;
            p.y = p.homeY;
            p.vx = 0;
            p.vy = 0;
          }
        } else if (!prefersReducedMotion) {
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
              const waveForce = ((1 - band / 34) * rip.strength * 0.28) / p.mass;
              p.vx += (rdx / rDist) * waveForce;
              p.vy += (rdy / rDist) * waveForce;
            }
          }

          // Continuous gentle ambient motion so spheres drift calmly even at rest
          const ambientX = p.isLeaf
            ? Math.sin(time * 0.85 + p.phase) * 1.4
            : Math.sin(time * 0.45 + p.phase) * 10;
          const ambientY = p.isLeaf
            ? Math.cos(time * 0.72 + p.phase) * 1.4
            : Math.cos(time * 0.38 + p.phase * 1.3) * 10;

          const hx = p.homeX + ambientX - p.x;
          const hy = p.homeY + ambientY - p.y;
          p.vx = (p.vx + hx * spring) * damping;
          p.vy = (p.vy + hy * spring) * damping;

          p.x += p.vx;
          p.y += p.vy;
        }

        if (introAlphaMult <= 0.01) continue;

        if (inFlightStreak) {
          const speed = Math.hypot(p.vx, p.vy);
          if (speed > 2.2) {
            const tailLen = Math.min(26, speed * 1.45);
            const nx = p.vx / speed;
            const ny = p.vy / speed;
            ctx.strokeStyle =
              p.spriteIdx === 2
                ? `rgba(255, 255, 255, ${0.28 * introAlphaMult})`
                : `rgba(198, 244, 50, ${0.34 * introAlphaMult})`;
            ctx.lineWidth = Math.max(0.8, p.radius * 0.85);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - nx * tailLen, p.y - ny * tailLen);
            ctx.stroke();
          }
        }

        const displacement = Math.abs(p.x - p.homeX) + Math.abs(p.y - p.homeY);
        const isDisplaced = !inShowreel && displacement > 3.2;

        const distToCrest = Math.abs(p.anatomyOrder - shimmerWavePos);
        const shimmerBoost =
          !prefersReducedMotion && p.isLeaf && shimmerWavePos > -0.2 && shimmerWavePos < 1.3 && distToCrest < 0.16
            ? 1 - distToCrest / 0.16
            : 0;

        const breathe = prefersReducedMotion
          ? 1
          : p.isLeaf
            ? 1 + Math.sin(time * 1.35 + p.phase) * 0.08
            : 0.9 + Math.sin(time * 0.9 + p.phase) * 0.25;

        const r = isDisplaced
          ? Math.min(3.0, p.radius * (1.2 + Math.min(0.4, displacement * 0.012)))
          : p.radius * breathe * (1 + shimmerBoost * 0.36);

        const sprite =
          (isDisplaced && displacement > 10 && p.spriteIdx !== 3) || shimmerBoost > 0.55
            ? sprites[2]
            : sprites[p.spriteIdx];

        ctx.globalAlpha = Math.min(
          1,
          (isDisplaced ? p.alpha + 0.25 : p.alpha + shimmerBoost * 0.22) * introAlphaMult
        );
        const dSize = r * 3.1;
        ctx.drawImage(sprite, p.x - dSize * 0.5, p.y - dSize * 0.5, dSize, dSize);
      }

      ctx.globalAlpha = 1;

      if (pointer.active && !prefersReducedMotion && !inShowreel) {
        const spot = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          2,
          pointer.x,
          pointer.y,
          interactRadius * 0.95
        );
        spot.addColorStop(0, 'rgba(198, 244, 50, 0.22)');
        spot.addColorStop(0.5, 'rgba(198, 244, 50, 0.06)');
        spot.addColorStop(1, 'rgba(198, 244, 50, 0)');
        ctx.fillStyle = spot;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, interactRadius * 0.95, 0, Math.PI * 2);
        ctx.fill();

        if (!pointer.isTouch) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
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
        ctx.strokeStyle = `rgba(198, 244, 50, ${ringAlpha})`;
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
