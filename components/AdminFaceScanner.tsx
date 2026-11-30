import React, { useEffect, useRef, useState } from 'react';
import * as faceapi from '@vladmandic/face-api';
import { db } from '../firebase';
import { doc, getDoc, setDoc, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import {
  Camera,
  CheckCircle2,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  ScanFace,
  UserCheck,
  UserX,
  Loader2,
} from 'lucide-react';

interface AdminFaceScannerProps {
  onVerified: () => void;
}

type ScannerMode = 'loading' | 'enroll' | 'verify';
type ScannerStatus =
  | 'initializing'
  | 'camera_error'
  | 'no_face'
  | 'scanning'
  | 'processing'
  | 'enrolled'
  | 'verified'
  | 'rejected';

const REQUIRED_SAMPLES = 6;
const MATCH_THRESHOLD = 0.48;

function averageAndNormalizeDescriptors(descriptors: Float32Array[]): Float32Array {
  const len = descriptors[0].length;
  const avg = new Float32Array(len);
  for (const d of descriptors) {
    for (let i = 0; i < len; i++) {
      avg[i] += d[i];
    }
  }
  let norm = 0;
  for (let i = 0; i < len; i++) {
    avg[i] /= descriptors.length;
    norm += avg[i] * avg[i];
  }
  norm = Math.sqrt(norm) || 1;
  for (let i = 0; i < len; i++) {
    avg[i] /= norm;
  }
  return avg;
}

function captureSnapshot(video: HTMLVideoElement): string {
  const targetWidth = 360;
  const ratio = video.videoHeight ? video.videoHeight / video.videoWidth : 0.75;
  const targetHeight = Math.round(targetWidth * ratio);
  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  // Mirror horizontally to match front camera preview
  ctx.translate(targetWidth, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, 0, 0, targetWidth, targetHeight);
  return canvas.toDataURL('image/jpeg', 0.82);
}

function drawFaceHackerOverlay(
  canvas: HTMLCanvasElement,
  video: HTMLVideoElement,
  detection: faceapi.WithFaceLandmarks<{ detection: faceapi.FaceDetection }, faceapi.FaceLandmarks68> | null,
  status: ScannerStatus,
  progress: number
) {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  if (!vw || !vh) return;

  if (canvas.width !== vw || canvas.height !== vh) {
    canvas.width = vw;
    canvas.height = vh;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, vw, vh);

  if (!detection) return;

  const { box } = detection.detection;
  const pts = detection.landmarks.positions;

  const isRejected = status === 'rejected';
  const primaryColor = isRejected ? '#fb7185' : '#10b981';
  const brightColor = isRejected ? '#fda4af' : '#34d399';
  const glowColor = isRejected ? 'rgba(244, 63, 94, 0.7)' : 'rgba(16, 185, 129, 0.75)';

  ctx.save();

  // 1. Subtle bounding box around actual detected face
  ctx.strokeStyle = isRejected ? 'rgba(251, 113, 133, 0.35)' : 'rgba(52, 211, 153, 0.3)';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([5, 5]);
  ctx.strokeRect(box.x, box.y, box.width, box.height);
  ctx.setLineDash([]);

  // 2. Corner HUD brackets locked onto the detected face
  const cornerLen = Math.max(16, Math.min(34, box.width * 0.18));
  ctx.strokeStyle = brightColor;
  ctx.lineWidth = 3;
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 12;

  const x1 = box.x;
  const y1 = box.y;
  const x2 = box.x + box.width;
  const y2 = box.y + box.height;

  ctx.beginPath();
  // Top-left
  ctx.moveTo(x1, y1 + cornerLen);
  ctx.lineTo(x1, y1);
  ctx.lineTo(x1 + cornerLen, y1);
  // Top-right
  ctx.moveTo(x2 - cornerLen, y1);
  ctx.lineTo(x2, y1);
  ctx.lineTo(x2, y1 + cornerLen);
  // Bottom-left
  ctx.moveTo(x1, y2 - cornerLen);
  ctx.lineTo(x1, y2);
  ctx.lineTo(x1 + cornerLen, y2);
  // Bottom-right
  ctx.moveTo(x2 - cornerLen, y2);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x2, y2 - cornerLen);
  ctx.stroke();

  // 3. Sweeping laser beam strictly across the detected face height
  if (status === 'scanning' || status === 'processing') {
    const t = (Date.now() % 1400) / 1400;
    const wave = 0.5 - 0.5 * Math.cos(t * Math.PI * 2);
    const scanY = y1 + wave * box.height;

    const grad = ctx.createLinearGradient(x1, scanY - 14, x1, scanY + 14);
    grad.addColorStop(0, 'rgba(16, 185, 129, 0)');
    grad.addColorStop(0.5, 'rgba(52, 211, 153, 0.35)');
    grad.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.shadowBlur = 0;
    ctx.fillStyle = grad;
    ctx.fillRect(x1, scanY - 14, box.width, 28);

    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = 'rgba(52, 211, 153, 0.95)';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(x1 + 4, scanY);
    ctx.lineTo(x2 - 4, scanY);
    ctx.stroke();
  }

  // 4. Real 68-point facial landmark contours + biometric mesh lines directly over face
  ctx.shadowBlur = 6;
  ctx.shadowColor = glowColor;
  ctx.strokeStyle = isRejected ? 'rgba(251, 113, 133, 0.75)' : 'rgba(52, 211, 153, 0.72)';
  ctx.lineWidth = 1.25;

  const drawPath = (indices: number[], close = false) => {
    if (indices.some((idx) => !pts[idx])) return;
    ctx.beginPath();
    ctx.moveTo(pts[indices[0]].x, pts[indices[0]].y);
    for (let i = 1; i < indices.length; i++) {
      ctx.lineTo(pts[indices[i]].x, pts[indices[i]].y);
    }
    if (close) ctx.closePath();
    ctx.stroke();
  };

  // Jawline, eyebrows, nose, eyes, lips
  drawPath([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
  drawPath([17, 18, 19, 20, 21]);
  drawPath([22, 23, 24, 25, 26]);
  drawPath([27, 28, 29, 30]);
  drawPath([31, 32, 33, 34, 35]);
  drawPath([36, 37, 38, 39, 40, 41], true);
  drawPath([42, 43, 44, 45, 46, 47], true);
  drawPath([48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59], true);

  // Hacker biometric triangulation web connecting facial vectors
  ctx.strokeStyle = isRejected ? 'rgba(251, 113, 133, 0.35)' : 'rgba(16, 185, 129, 0.38)';
  ctx.lineWidth = 0.9;
  const links: [number, number][] = [
    [17, 36], [21, 27], [22, 27], [26, 45],
    [36, 27], [45, 27], [39, 30], [42, 30],
    [36, 31], [45, 35], [30, 48], [30, 54],
    [2, 31], [14, 35], [4, 48], [12, 54],
    [48, 8], [54, 8], [33, 51],
  ];
  ctx.beginPath();
  for (const [a, b] of links) {
    if (pts[a] && pts[b]) {
      ctx.moveTo(pts[a].x, pts[a].y);
      ctx.lineTo(pts[b].x, pts[b].y);
    }
  }
  ctx.stroke();

  // Key landmark tracking nodes
  ctx.fillStyle = brightColor;
  const keyIndices = [0, 8, 16, 17, 21, 22, 26, 27, 30, 33, 36, 39, 42, 45, 48, 51, 54, 57];
  for (const idx of keyIndices) {
    const p = pts[idx];
    if (!p) continue;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Progress bar anchored just below face bounding box
  if (progress > 0 && status === 'scanning') {
    const barW = Math.max(80, box.width * 0.7);
    const barX = box.x + (box.width - barW) / 2;
    const barY = Math.min(vh - 12, box.y + box.height + 10);
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(barX, barY, barW, 5);
    ctx.fillStyle = primaryColor;
    ctx.fillRect(barX, barY, (barW * progress) / 100, 5);
  }

  ctx.restore();
}

const AdminFaceScanner: React.FC<AdminFaceScannerProps> = ({ onVerified }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const samplesRef = useRef<Float32Array[]>([]);
  const missedFramesRef = useRef(0);
  const ownerDescriptorRef = useRef<Float32Array | null>(null);
  const statusRef = useRef<ScannerStatus>('initializing');
  const modeRef = useRef<ScannerMode>('loading');

  const [mode, setMode] = useState<ScannerMode>('loading');
  const [status, setStatus] = useState<ScannerStatus>('initializing');
  const [scanProgress, setScanProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [matchScore, setMatchScore] = useState<number | null>(null);
  const [ownerPhoto, setOwnerPhoto] = useState<string | null>(null);
  const [faceTooFar, setFaceTooFar] = useState(false);
  const [attemptKey, setAttemptKey] = useState(0);

  const updateStatus = (next: ScannerStatus) => {
    statusRef.current = next;
    setStatus(next);
  };

  const updateMode = (next: ScannerMode) => {
    modeRef.current = next;
    setMode(next);
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const startScanner = async () => {
    stopCamera();
    samplesRef.current = [];
    missedFramesRef.current = 0;
    setScanProgress(0);
    setMatchScore(null);
    setFaceTooFar(false);
    setErrorMessage('');
    updateStatus('initializing');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      updateStatus('camera_error');
      setErrorMessage("Qurilmangiz brauzerida kamera qo'llab-quvvatlanmaydi.");
      return;
    }

    try {
      // 1. Load biometric models + check enrolled admin face in Firebase
      const [biometricSnap] = await Promise.all([
        getDoc(doc(db, 'settings', 'admin_biometric')),
        faceapi.nets.tinyFaceDetector.isLoaded
          ? Promise.resolve()
          : faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
        faceapi.nets.faceLandmark68Net.isLoaded
          ? Promise.resolve()
          : faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
        faceapi.nets.faceRecognitionNet.isLoaded
          ? Promise.resolve()
          : faceapi.nets.faceRecognitionNet.loadFromUri('/models'),
      ]);

      if (biometricSnap.exists()) {
        const data = biometricSnap.data();
        if (Array.isArray(data?.descriptor) && data.descriptor.length === 128) {
          ownerDescriptorRef.current = new Float32Array(data.descriptor);
          setOwnerPhoto(data.photoUrl || null);
          updateMode('verify');
        } else {
          ownerDescriptorRef.current = null;
          updateMode('enroll');
        }
      } else {
        ownerDescriptorRef.current = null;
        updateMode('enroll');
      }

      // 2. Request live front camera
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }

      updateStatus('no_face');
      setAttemptKey((k) => k + 1);
    } catch (err: any) {
      updateStatus('camera_error');
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setErrorMessage("Kamera ruxsati rad etildi. Yuzni tekshirish uchun kameraga ruxsat bering.");
      } else {
        setErrorMessage("Kamera yoki biometrik modulni ishga tushirib bo'lmadi.");
      }
    }
  };

  useEffect(() => {
    startScanner();
    return () => {
      stopCamera();
    };
  }, []);

  // Live face tracking + verification loop
  useEffect(() => {
    if (status === 'initializing' || status === 'camera_error') return;

    let cancelled = false;
    let timerId: number | null = null;
    const detectorOptions = new faceapi.TinyFaceDetectorOptions({
      inputSize: 320,
      scoreThreshold: 0.55,
    });

    const tick = async () => {
      if (cancelled) return;
      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (!video || !canvas || video.readyState < 2 || video.videoWidth === 0) {
        timerId = window.setTimeout(tick, 120);
        return;
      }

      // Re-attach stream if needed
      if (streamRef.current && video.srcObject !== streamRef.current) {
        video.srcObject = streamRef.current;
      }

      try {
        const detection = await faceapi
          .detectSingleFace(video, detectorOptions)
          .withFaceLandmarks()
          .withFaceDescriptor();

        if (cancelled) return;

        const curStatus = statusRef.current;

        // If already finished (enrolled / verified / rejected), keep drawing wireframe on face if visible
        if (curStatus === 'enrolled' || curStatus === 'verified' || curStatus === 'rejected' || curStatus === 'processing') {
          drawFaceHackerOverlay(canvas, video, detection || null, curStatus, 100);
          timerId = window.setTimeout(tick, 120);
          return;
        }

        const faceWidthRatio = detection ? detection.detection.box.width / video.videoWidth : 0;

        if (!detection || faceWidthRatio < 0.16) {
          missedFramesRef.current += 1;
          if (missedFramesRef.current >= 3) {
            // No valid face visible in camera -> strictly block & reset progress!
            samplesRef.current = [];
            setScanProgress(0);
            setFaceTooFar(Boolean(detection && faceWidthRatio < 0.16));
            updateStatus('no_face');
            drawFaceHackerOverlay(canvas, video, null, 'no_face', 0);
          }
          timerId = window.setTimeout(tick, 110);
          return;
        }

        // Valid face detected on camera!
        missedFramesRef.current = 0;
        setFaceTooFar(false);
        updateStatus('scanning');

        samplesRef.current.push(detection.descriptor);
        const progress = Math.min(100, Math.round((samplesRef.current.length / REQUIRED_SAMPLES) * 100));
        setScanProgress(progress);

        drawFaceHackerOverlay(canvas, video, detection, 'scanning', progress);

        if (samplesRef.current.length >= REQUIRED_SAMPLES) {
          updateStatus('processing');
          const avgDescriptor = averageAndNormalizeDescriptors(samplesRef.current);
          const photoUrl = captureSnapshot(video);

          if (modeRef.current === 'enroll') {
            // FIRST ENTRY: Save owner's face & descriptor into Firebase Firestore
            await setDoc(doc(db, 'settings', 'admin_biometric'), {
              descriptor: Array.from(avgDescriptor),
              photoUrl,
              enrolledAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });

            if (cancelled) return;
            ownerDescriptorRef.current = avgDescriptor;
            setOwnerPhoto(photoUrl);
            updateStatus('enrolled');
            window.setTimeout(() => {
              if (!cancelled) {
                stopCamera();
                onVerified();
              }
            }, 1150);
          } else {
            // SUBSEQUENT ENTRIES: Strictly compare against enrolled owner face in Firebase
            const stored = ownerDescriptorRef.current;
            if (!stored) {
              updateStatus('rejected');
              return;
            }
            const distance = faceapi.euclideanDistance(avgDescriptor, stored);
            const similarity = Math.max(
              0,
              Math.min(99.8, Math.round((1 - Math.pow(distance / 0.85, 1.35)) * 1000) / 10)
            );
            setMatchScore(similarity);

            if (distance <= MATCH_THRESHOLD) {
              updateStatus('verified');
              window.setTimeout(() => {
                if (!cancelled) {
                  stopCamera();
                  onVerified();
                }
              }, 950);
            } else {
              // DIFFERENT PERSON DETECTED -> BLOCK ACCESS!
              updateStatus('rejected');
              if (photoUrl) {
                addDoc(collection(db, 'monitoring_snaps'), {
                  userId: 'admin_gate_rejected',
                  userName: "Noma'lum shaxs",
                  action: 'Admin Panel (Rad etildi)',
                  photoUrl,
                  snapNumber: 1,
                  joinedDate: new Date().toLocaleDateString('uz-UZ'),
                  timestamp: serverTimestamp(),
                }).catch(() => {});
              }
            }
          }
        }
      } catch (err) {
        console.error('Biometric scan error:', err);
      }

      if (!cancelled) {
        timerId = window.setTimeout(tick, 90);
      }
    };

    timerId = window.setTimeout(tick, 100);
    return () => {
      cancelled = true;
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [attemptKey, onVerified]);

  const handleRetryScan = () => {
    samplesRef.current = [];
    setScanProgress(0);
    setMatchScore(null);
    setFaceTooFar(false);
    updateStatus('no_face');
    setAttemptKey((k) => k + 1);
  };

  const badgeText = (() => {
    if (status === 'initializing') return 'YUKLANMOQDA';
    if (status === 'camera_error') return 'KAMERA XATOSI';
    if (status === 'no_face') return 'YUZ KUTILMOQDA';
    if (status === 'scanning') return mode === 'enroll' ? 'ROYXATGA OLISH' : 'SKANERLASH';
    if (status === 'processing') return 'TEKSHIRUV';
    if (status === 'enrolled') return 'SAQLANDI';
    if (status === 'verified') return 'TASDIQLANDI';
    return 'RAD ETILDI';
  })();

  const isRejected = status === 'rejected';
  const isSuccess = status === 'verified' || status === 'enrolled';

  return (
    <div
      className={`w-full max-w-lg mx-auto bg-[#050a0e] border rounded-3xl p-4 sm:p-6 shadow-[0_0_50px_rgba(16,185,129,0.12)] text-slate-100 overflow-hidden relative transition-colors ${
        isRejected ? 'border-rose-500/60 shadow-[0_0_50px_rgba(244,63,94,0.2)]' : 'border-emerald-500/30'
      }`}
    >
      {/* Top Terminal Header */}
      <div className="flex items-center justify-between gap-2.5 pb-3.5 mb-3.5 border-b border-emerald-500/20">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
              isRejected
                ? 'bg-rose-500/15 border-rose-500/40 text-rose-400'
                : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
            }`}
          >
            <ScanFace size={20} />
          </div>
          <div className="min-w-0">
            <h2 className="font-mono-num text-xs sm:text-sm font-bold text-emerald-400 tracking-wider uppercase truncate">
              {mode === 'enroll' ? "BIOMETRIK RO'YXATDAN O'TISH" : 'FACE-ID XAVFSIZLIK TIZIMI'}
            </h2>
            <p className="font-mono-num text-[11px] text-slate-400 truncate">
              {mode === 'enroll'
                ? '1-kirish: yuzingiz suratga olinib Firebasega saqlanadi'
                : "Bazadagi admin yuzi bilan jonli taqqoslash"}
            </p>
          </div>
        </div>
        <span
          className={`font-mono-num text-[10px] sm:text-[11px] px-2.5 py-1 rounded-lg border shrink-0 font-bold ${
            isRejected
              ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
              : isSuccess
              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
              : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
          }`}
        >
          {badgeText}
        </span>
      </div>

      {/* Camera Viewport + Real Face Mesh Canvas */}
      <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-slate-950 border border-emerald-500/30 mb-4">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover scale-x-[-1] contrast-115 brightness-95"
        />
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-x-[-1]"
        />

        {/* Subtle HUD Grid */}
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(16,185,129,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(16,185,129,0.28) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* Initializing Loader */}
        {status === 'initializing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center bg-[#04090d]/95 z-10">
            <Loader2 size={34} className="text-emerald-400 animate-spin" />
            <p className="font-mono-num text-xs text-emerald-300">
              Biometrik neyron tarmoq va kamera ishga tushirilmoqda...
            </p>
          </div>
        )}

        {/* Camera Error — NO fake bypass allowed */}
        {status === 'camera_error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-5 text-center bg-[#09070a]/95 z-10">
            <ShieldAlert size={38} className="text-rose-400" />
            <p className="text-xs sm:text-sm text-slate-200 max-w-xs leading-relaxed font-medium">
              {errorMessage}
            </p>
            <button
              type="button"
              onClick={startScanner}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors"
            >
              <RefreshCw size={15} /> Kamerani qayta yoqish
            </button>
          </div>
        )}

        {/* No Face Detected Banner */}
        {status === 'no_face' && (
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 bg-black/75 backdrop-blur-md border border-amber-500/40 rounded-xl px-3.5 py-2.5 flex items-center justify-center gap-2 text-center">
            <Camera size={16} className="text-amber-400 shrink-0" />
            <span className="font-mono-num text-[11px] sm:text-xs text-amber-200 font-semibold">
              {faceTooFar
                ? "Yuzingizni kameraga yaqinroq olib keling"
                : "Ekranda yuz aniqlanmadi — yuzingizni kameraga tuting"}
            </span>
          </div>
        )}

        {/* Processing Overlay */}
        {status === 'processing' && (
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 bg-black/80 backdrop-blur-md border border-emerald-500/40 rounded-xl px-3.5 py-2 flex items-center justify-center gap-2">
            <Loader2 size={15} className="text-emerald-400 animate-spin" />
            <span className="font-mono-num text-[11px] text-emerald-300 font-semibold">
              {mode === 'enroll' ? 'Firebase bazasiga saqlanmoqda...' : 'Yuz vektori solishtirilmoqda...'}
            </span>
          </div>
        )}

        {/* Verified / Enrolled Success Overlay */}
        {isSuccess && (
          <div className="absolute inset-0 bg-emerald-950/75 backdrop-blur-xs flex flex-col items-center justify-center gap-2.5 p-4 text-center z-10">
            {ownerPhoto && (
              <img
                src={ownerPhoto}
                alt="Egasi"
                className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-400 shadow-lg"
              />
            )}
            <CheckCircle2 size={40} className="text-emerald-400" />
            <span className="font-mono-num text-sm sm:text-base font-bold tracking-wider text-emerald-300 uppercase">
              {status === 'enrolled' ? 'EGASI YUZI FIREBASEGA SAQLANDI' : 'SHAXSINGIZ TASDIQLANDI'}
            </span>
            {matchScore !== null && (
              <span className="font-mono-num text-xs text-emerald-200/90">
                Moslik: {matchScore}%
              </span>
            )}
          </div>
        )}

        {/* Rejected Overlay (Different Person) */}
        {isRejected && (
          <div className="absolute inset-0 bg-rose-950/85 backdrop-blur-xs flex flex-col items-center justify-center gap-3 p-5 text-center z-10">
            <UserX size={44} className="text-rose-400" />
            <div>
              <h3 className="font-mono-num text-sm sm:text-base font-black text-rose-300 uppercase tracking-wider">
                BEGONA SHAXS — KIRISH RAD ETILDI!
              </h3>
              <p className="text-xs text-rose-200/90 mt-1 max-w-xs">
                Kameradagi yuz Firebase bazasida saqlangan admin yuziga mos kelmadi
                {matchScore !== null ? ` (${matchScore}%).` : '.'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleRetryScan}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold inline-flex items-center gap-2 shadow-lg transition-colors"
            >
              <RefreshCw size={15} /> Qayta tekshirish
            </button>
          </div>
        )}

        {/* Top Live Telemetry Strip */}
        {(status === 'scanning' || status === 'no_face') && (
          <div className="pointer-events-none absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 font-mono-num text-[10px]">
            <span className="px-2 py-1 rounded-md bg-black/65 border border-emerald-500/30 text-emerald-300">
              {status === 'scanning' ? 'FACE_LOCKED: TRUE' : 'FACE_LOCKED: FALSE'}
            </span>
            <span className="px-2 py-1 rounded-md bg-black/65 border border-emerald-500/30 text-emerald-300">
              SCAN: {scanProgress}%
            </span>
          </div>
        )}
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5 mb-4">
        <div className="flex items-center justify-between font-mono-num text-[11px]">
          <span className="text-slate-400 flex items-center gap-1.5">
            {mode === 'enroll' ? (
              <><ShieldCheck size={13} className="text-emerald-400" /> EGASI YUZINI SAQLASH</>
            ) : (
              <><UserCheck size={13} className="text-emerald-400" /> YUZNI TAQQOSLASH</>
            )}
          </span>
          <span className={isRejected ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
            {scanProgress}%
          </span>
        </div>
        <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden border border-emerald-500/20">
          <div
            className={`h-full transition-all duration-150 ${
              isRejected
                ? 'bg-rose-500'
                : 'bg-gradient-to-r from-emerald-600 to-teal-400'
            }`}
            style={{ width: `${scanProgress}%` }}
          />
        </div>
      </div>

      {/* Status Log Box */}
      <div className="bg-black/75 border border-emerald-500/20 rounded-xl p-3 font-mono-num text-[11px] space-y-1 text-slate-300">
        <div className="text-emerald-400">
          &gt; ENGINE :: 68-LANDMARK + 128D_FACE_NET
        </div>
        <div className="text-slate-400">
          &gt; FIREBASE :: {mode === 'enroll' ? 'YANGI BIOMETRIYA YOZILMOQDA' : 'EGASI SHABLONI YUKLANDI'}
        </div>
        <div className={isRejected ? 'text-rose-400 font-bold' : 'text-emerald-300 font-semibold'}>
          &gt; HOLAT ::{' '}
          {status === 'no_face'
            ? "YUZ KO'RINMASA O'TKAZILMAYDI"
            : status === 'scanning'
            ? `YUZ SKANERLANMOQDA (${scanProgress}%)`
            : status === 'enrolled'
            ? 'YUZ SAQLANDI VA TASDIQLANDI'
            : status === 'verified'
            ? `EGASI TASDIQLANDI (${matchScore ?? 99}%)`
            : status === 'rejected'
            ? 'RUXSATSIZ SHAXS — BLOKLANDI'
            : status === 'camera_error'
            ? 'KAMERA TALAB QILINADI'
            : 'TAYYORLANMOQDA...'}
        </div>
      </div>
    </div>
  );
};

export default AdminFaceScanner;
