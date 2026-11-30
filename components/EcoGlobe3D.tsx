import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { AppSection } from '../types';
import { ArrowRight, Compass, Globe } from 'lucide-react';
import fallbackHeroImg from '../src/assets/images/hero_sanctuary_twilight_1795791928350.jpg';

export interface EcoBeacon {
  id: string;
  name: string;
  region: string;
  lat: number;
  lon: number;
  metric: string;
  summary: string;
  targetSection: AppSection;
  actionLabel: string;
  color: string;
}

export const ECO_BEACONS: EcoBeacon[] = [
  {
    id: 'tayloq',
    name: 'Tayloq · 27-maktab',
    region: 'Samarqand viloyati',
    lat: 39.6,
    lon: 67.2,
    metric: 'Markaziy baza',
    summary: 'Eco27 tashabbusi markazi: maktab bog‘i, chiqindi saralash nuqtalari va yoshlar eko-klubi.',
    targetSection: AppSection.NEWS_FORUM,
    actionLabel: 'Tanlovlarni ko‘rish',
    color: '#10b981',
  },
  {
    id: 'aral',
    name: 'Orolbo‘yi hududi',
    region: 'Qoraqalpog‘iston',
    lat: 45.2,
    lon: 59.3,
    metric: 'Suv va iqlim',
    summary: 'Orol dengizining qurishi, saksovulzorlar barpo etish va suv resurslarini tejash tahlili.',
    targetSection: AppSection.PROBLEMS,
    actionLabel: 'Muammolar tahlili',
    color: '#38bdf8',
  },
  {
    id: 'zarafshon',
    name: 'Zarafshon qo‘riqxonasi',
    region: 'Samarqand',
    lat: 38.4,
    lon: 64.8,
    metric: 'Qizil kitob',
    summary: 'Buxoro bug‘usi va noyob to‘qay o‘simliklarini muhofaza qilish hududi.',
    targetSection: AppSection.RESERVES,
    actionLabel: 'Qo‘riqxonalar',
    color: '#34d399',
  },
  {
    id: 'tashkent',
    name: 'Toshkent havo nazorati',
    region: 'Toshkent shahri',
    lat: 41.3,
    lon: 69.3,
    metric: 'PM2.5 tahlili',
    summary: 'Shahar havosi sifati, yashil kamarlar va transport chiqindilarini kamaytirish.',
    targetSection: AppSection.PROBLEMS,
    actionLabel: 'Havo tahliliga o‘tish',
    color: '#f59e0b',
  },
];

interface EcoGlobe3DProps {
  onNavigate: (section: AppSection) => void;
}

function latLonToVector3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

// Deterministic pseudo-noise for organic procedural continents
function hash2D(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function smoothNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);
  return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v;
}

function fbm(x: number, y: number): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    val += amp * smoothNoise(x * freq, y * freq);
    freq *= 2.05;
    amp *= 0.5;
  }
  return val;
}

function createProceduralEarthTextures(): {
  colorMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  cloudMap: THREE.CanvasTexture;
} {
  const width = 1024;
  const height = 512;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const cCtx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d')!;

  // Base deep ocean gradient
  const oceanGrad = cCtx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#0c2738');
  oceanGrad.addColorStop(0.5, '#051a2a');
  oceanGrad.addColorStop(1, '#0c2738');
  cCtx.fillStyle = oceanGrad;
  cCtx.fillRect(0, 0, width, height);

  // Ocean roughness (smoother)
  rCtx.fillStyle = '#3a3a3a';
  rCtx.fillRect(0, 0, width, height);

  // Stylized macro continent centers (lon, lat, rx, ry) so Central Asia & world silhouette feel natural
  const landBlobs: [number, number, number, number][] = [
    // Eurasia + Central Asia
    [65, 48, 52, 26],
    [105, 38, 32, 22],
    [22, 50, 22, 16],
    [78, 22, 16, 16],
    // Africa
    [20, 8, 22, 28],
    [28, -14, 15, 18],
    // North America
    [-102, 46, 32, 22],
    [-86, 24, 14, 14],
    // South America
    [-60, -14, 18, 26],
    // Australia
    [134, -24, 18, 14],
    // Greenland
    [-42, 72, 16, 10],
  ];

  const imgData = cCtx.getImageData(0, 0, width, height);
  const roughData = rCtx.getImageData(0, 0, width, height);
  const pixels = imgData.data;
  const rPixels = roughData.data;

  for (let py = 0; py < height; py++) {
    const lat = 90 - (py / height) * 180;
    for (let px = 0; px < width; px++) {
      const lon = (px / width) * 360 - 180;
      const idx = (py * width + px) * 4;

      // Polar ice caps
      const polarFactor = Math.abs(lat) + fbm(px * 0.03, py * 0.03) * 14;
      if (polarFactor > 84) {
        pixels[idx] = 205;
        pixels[idx + 1] = 228;
        pixels[idx + 2] = 232;
        pixels[idx + 3] = 255;
        rPixels[idx] = rPixels[idx + 1] = rPixels[idx + 2] = 175;
        continue;
      }

      // Compute continent field
      let maxField = 0;
      for (let b = 0; b < landBlobs.length; b++) {
        const [blon, blat, rx, ry] = landBlobs[b];
        const dx = (lon - blon) / rx;
        const dy = (lat - blat) / ry;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 1.35) {
          const val = Math.max(0, 1.15 - dist);
          if (val > maxField) maxField = val;
        }
      }

      const n = fbm(px * 0.018, py * 0.018);
      const elevation = maxField + (n - 0.48) * 0.65;

      if (elevation > 0.34) {
        // Landmass: lush botanical emerald + highland olive
        const forestNoise = fbm(px * 0.04 + 12, py * 0.04 + 7);
        const isHighland = elevation > 0.62;
        if (isHighland) {
          pixels[idx] = 34 + forestNoise * 35;
          pixels[idx + 1] = 126 + forestNoise * 42;
          pixels[idx + 2] = 88 + forestNoise * 25;
        } else {
          pixels[idx] = 16 + forestNoise * 24;
          pixels[idx + 1] = 95 + forestNoise * 55;
          pixels[idx + 2] = 66 + forestNoise * 28;
        }
        rPixels[idx] = rPixels[idx + 1] = rPixels[idx + 2] = 215;
      } else if (elevation > 0.27) {
        // Coastal shelf glow
        pixels[idx] = 10;
        pixels[idx + 1] = 56;
        pixels[idx + 2] = 72;
        rPixels[idx] = rPixels[idx + 1] = rPixels[idx + 2] = 70;
      }
    }
  }

  cCtx.putImageData(imgData, 0, 0);
  rCtx.putImageData(roughData, 0, 0);

  // Cloud layer texture
  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = 512;
  cloudCanvas.height = 256;
  const clCtx = cloudCanvas.getContext('2d')!;
  const clImg = clCtx.createImageData(512, 256);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 512; x++) {
      const i = (y * 512 + x) * 4;
      const n = fbm(x * 0.03 + 4.1, y * 0.04 + 9.2);
      const alpha = n > 0.56 ? Math.min(180, (n - 0.56) * 650) : 0;
      clImg.data[i] = 220;
      clImg.data[i + 1] = 248;
      clImg.data[i + 2] = 242;
      clImg.data[i + 3] = alpha;
    }
  }
  clCtx.putImageData(clImg, 0, 0);

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.needsUpdate = true;

  const cloudMap = new THREE.CanvasTexture(cloudCanvas);
  cloudMap.colorSpace = THREE.SRGBColorSpace;
  cloudMap.needsUpdate = true;

  return { colorMap, roughnessMap, cloudMap };
}

const EcoGlobe3D: React.FC<EcoGlobe3DProps> = ({ onNavigate }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedBeacon, setSelectedBeacon] = useState<EcoBeacon>(ECO_BEACONS[0]);
  const [webglError, setWebglError] = useState(false);

  // Ref for smooth camera targeting when clicking region tabs
  const targetFocusRef = useRef<{ lat: number; lon: number } | null>({
    lat: ECO_BEACONS[0].lat,
    lon: ECO_BEACONS[0].lon,
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 500;

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const handleContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    const radiusDist = width < 640 ? 6.2 : 5.3;
    // Start facing Central Asia
    const initVec = latLonToVector3(38, 66, radiusDist);
    camera.position.copy(initVec);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enableZoom = false; // Do not hijack page scroll
    controls.enablePan = false;
    controls.rotateSpeed = 0.65;
    controls.autoRotate = !prefersReducedMotion;
    controls.autoRotateSpeed = 0.45;

    // Stop auto-snap when user grabs globe manually
    const onControlStart = () => {
      targetFocusRef.current = null;
      controls.autoRotate = false;
    };
    controls.addEventListener('start', onControlStart);

    // Three-point studio lighting
    const ambientLight = new THREE.AmbientLight(0x94a3b8, 0.75);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 2.2);
    keyLight.position.set(6, 4, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x10b981, 1.5);
    rimLight.position.set(-6, -2, -5);
    scene.add(rimLight);

    // Earth assembly group
    const earthGroup = new THREE.Group();
    scene.add(earthGroup);

    const { colorMap, roughnessMap, cloudMap } = createProceduralEarthTextures();

    const earthGeo = new THREE.SphereGeometry(2, 64, 64);
    const earthMat = new THREE.MeshStandardMaterial({
      map: colorMap,
      roughnessMap: roughnessMap,
      roughness: 0.78,
      metalness: 0.12,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthGroup.add(earthMesh);

    // Subtle scientific lat/lon grid sphere
    const gridGeo = new THREE.SphereGeometry(2.012, 24, 16);
    const gridMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      wireframe: true,
      transparent: true,
      opacity: 0.06,
    });
    const gridMesh = new THREE.Mesh(gridGeo, gridMat);
    earthGroup.add(gridMesh);

    // Cloud layer
    const cloudGeo = new THREE.SphereGeometry(2.035, 48, 48);
    const cloudMat = new THREE.MeshStandardMaterial({
      map: cloudMap,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    earthGroup.add(cloudMesh);

    // Fresnel Atmosphere Glow Shader
    const atmosGeo = new THREE.SphereGeometry(2.22, 48, 48);
    const atmosMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
          gl_FragColor = vec4(0.08, 0.78, 0.55, 1.0) * intensity * 1.15;
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
    const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
    scene.add(atmosMesh);

    // Orbital ring + Composite 5-part Eco-Monitoring Satellite
    const orbitGroup = new THREE.Group();
    orbitGroup.rotation.z = 0.42;
    orbitGroup.rotation.x = 0.25;
    scene.add(orbitGroup);

    const orbitRingGeo = new THREE.RingGeometry(2.64, 2.655, 96);
    const orbitRingMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.22,
    });
    const orbitRing = new THREE.Mesh(orbitRingGeo, orbitRingMat);
    orbitRing.rotation.x = Math.PI / 2;
    orbitGroup.add(orbitRing);

    const satellite = new THREE.Group();
    const satBus = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.08, 0.14),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.25 })
    );
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      metalness: 0.65,
      roughness: 0.2,
      emissive: 0x0369a1,
      emissiveIntensity: 0.35,
    });
    const wingLeft = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.01, 0.09), wingMat);
    wingLeft.position.x = -0.19;
    const wingRight = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.01, 0.09), wingMat);
    wingRight.position.x = 0.19;
    const sensorDish = new THREE.Mesh(
      new THREE.ConeGeometry(0.045, 0.05, 16),
      new THREE.MeshStandardMaterial({ color: 0x10b981, metalness: 0.5, roughness: 0.3 })
    );
    sensorDish.rotation.x = Math.PI;
    sensorDish.position.y = -0.06;
    satellite.add(satBus, wingLeft, wingRight, sensorDish);
    satellite.position.set(2.645, 0, 0);
    orbitGroup.add(satellite);

    // 3D Ecological Beacons (Raycaster-clickable)
    const clickableMeshes: THREE.Mesh[] = [];
    const beaconHalos: { mesh: THREE.Mesh; baseScale: number }[] = [];

    ECO_BEACONS.forEach((b) => {
      const pos = latLonToVector3(b.lat, b.lon, 2.02);
      const normal = pos.clone().normalize();
      const markerGroup = new THREE.Group();
      markerGroup.position.copy(pos);
      markerGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);

      const beaconColor = new THREE.Color(b.color);

      // Stem
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, 0.14, 8),
        new THREE.MeshBasicMaterial({ color: beaconColor })
      );
      stem.position.y = 0.07;

      // Glowing Head
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 16, 16),
        new THREE.MeshStandardMaterial({
          color: beaconColor,
          emissive: beaconColor,
          emissiveIntensity: 1.4,
          roughness: 0.2,
        })
      );
      head.position.y = 0.15;
      head.userData = { beaconId: b.id };
      clickableMeshes.push(head);

      // Base ring
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.04, 0.07, 24),
        new THREE.MeshBasicMaterial({
          color: beaconColor,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.75,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.005;
      beaconHalos.push({ mesh: ring, baseScale: 1 });

      markerGroup.add(stem, head, ring);
      earthGroup.add(markerGroup);
    });

    // Starfield
    const starCount = 450;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 14 + Math.random() * 18;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPositions[i * 3 + 2] = r * Math.cos(phi);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xcbd5e1,
      size: 0.06,
      transparent: true,
      opacity: 0.55,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Raycaster for clicking beacons
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const handleCanvasClick = (event: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.beaconId;
        const found = ECO_BEACONS.find((b) => b.id === hitId);
        if (found) {
          setSelectedBeacon(found);
          targetFocusRef.current = { lat: found.lat, lon: found.lon };
        }
      }
    };
    renderer.domElement.addEventListener('click', handleCanvasClick);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 600;
      const h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (!prefersReducedMotion) {
        cloudMesh.rotation.y = elapsed * 0.015;
        const satAngle = elapsed * 0.45;
        satellite.position.set(Math.cos(satAngle) * 2.645, 0, Math.sin(satAngle) * 2.645);
        satellite.rotation.y = -satAngle;

        beaconHalos.forEach((h, i) => {
          const pulse = 1 + 0.35 * Math.sin(elapsed * 2.6 + i);
          h.mesh.scale.set(pulse, pulse, 1);
        });
      }

      // Smoothly glide camera to selected beacon when triggered via HUD buttons
      if (targetFocusRef.current) {
        const targetPos = latLonToVector3(
          targetFocusRef.current.lat,
          targetFocusRef.current.lon,
          camera.position.length()
        );
        camera.position.lerp(targetPos, 0.055);
        camera.lookAt(0, 0, 0);
        if (camera.position.distanceTo(targetPos) < 0.05) {
          targetFocusRef.current = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', onControlStart);
      renderer.domElement.removeEventListener('click', handleCanvasClick);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      controls.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      colorMap.dispose();
      roughnessMap.dispose();
      cloudMap.dispose();
      renderer.dispose();
    };
  }, []);

  const handleSelectRegion = (beacon: EcoBeacon) => {
    setSelectedBeacon(beacon);
    targetFocusRef.current = { lat: beacon.lat, lon: beacon.lon };
  };

  return (
    <div className="relative w-full h-full min-h-[420px] sm:min-h-[500px] lg:min-h-[580px] flex flex-col justify-between">
      {/* 3D Canvas or Graceful Fallback */}
      {webglError ? (
        <div className="relative w-full h-full min-h-[420px] rounded-2xl overflow-hidden border border-white/10">
          <img
            src={fallbackHeroImg}
            alt="Eco27 Yer sayyorasi ko'rinishi"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-slate-950/50 flex items-center justify-center">
            <div className="flex items-center gap-2 text-emerald-300 text-sm font-medium">
              <Globe size={18} />
              <span>3D ko‘rinish vaqtincha yopiq</span>
            </div>
          </div>
        </div>
      ) : (
        <div
          ref={containerRef}
          className="w-full h-full min-h-[420px] sm:min-h-[500px] lg:min-h-[580px] cursor-grab active:cursor-grabbing"
          aria-label="Interaktiv 3D Yer sayyorasi modeli"
        />
      )}

      {/* Subtle Region Selector HUD */}
      <div className="relative lg:absolute lg:bottom-4 lg:left-4 lg:right-4 z-10 pointer-events-auto flex flex-col gap-3">
        {/* Region selector tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {ECO_BEACONS.map((beacon) => {
            const active = selectedBeacon.id === beacon.id;
            return (
              <button
                key={beacon.id}
                type="button"
                onClick={() => handleSelectRegion(beacon)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                  active
                    ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                    : 'bg-slate-950/70 backdrop-blur-md border-white/10 text-slate-300 hover:border-white/25 hover:text-white'
                }`}
              >
                {beacon.name}
              </button>
            );
          })}
        </div>

        {/* Active Beacon Info Card */}
        <div className="rounded-xl bg-slate-950/75 backdrop-blur-md border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium mb-1">
              <Compass size={13} />
              <span>{selectedBeacon.region}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedBeacon.metric}</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed line-clamp-2">
              {selectedBeacon.summary}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate(selectedBeacon.targetSection)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            {selectedBeacon.actionLabel}
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default EcoGlobe3D;
