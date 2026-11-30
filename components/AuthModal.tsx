import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Loader2,
  ArrowRight,
  ShieldAlert,
  Camera,
  CheckCircle2,
  AlertCircle,
  AtSign,
  User as UserIcon,
  Trash2,
} from 'lucide-react';
import { User } from '../types';
import { db, auth } from '../firebase';
import {
  doc,
  getDoc,
  getDocs,
  collection,
  query,
  where,
  limit,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import { safeJsonStringify } from '../utils/safeJson';
import { compressImage } from '../utils/imageCompressor';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  };
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo: auth?.currentUser?.providerData
        ? auth.currentUser.providerData.map((provider) => ({
            providerId: provider.providerId,
            displayName: provider.displayName,
            email: provider.email,
            photoUrl: provider.photoURL,
          }))
        : [],
    },
    operationType,
    path,
  };
  const serialized = safeJsonStringify(errInfo);
  console.error('Firestore Error: ', serialized);
  throw new Error(serialized);
}

interface AuthModalProps {
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
  onStartCamera: () => Promise<boolean>;
}

type UsernameStatus = 'idle' | 'invalid' | 'too_short' | 'checking' | 'available' | 'taken' | 'error';

const PRESET_AVATARS = [
  { seed: 'Abbos', label: 'Quvnoq' },
  { seed: 'Felix', label: 'Aqlli' },
  { seed: 'Aneka', label: 'Jasur' },
  { seed: 'Zoe', label: 'Mehribon' },
  { seed: 'Max', label: 'Chaqqon' },
  { seed: 'Luna', label: 'Tabiat' },
];

const getPresetAvatarUrl = (seed: string) =>
  `https://api.dicebear.com/7.x/adventurer/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9`;

const AuthModal: React.FC<AuthModalProps> = ({ onClose, onLoginSuccess, onStartCamera }) => {
  const [loading, setLoading] = useState(false);
  const [hasExistingProfile, setHasExistingProfile] = useState(false);

  const [fullName, setFullName] = useState('');
  const [rawUsername, setRawUsername] = useState('');
  const [avatarSeed, setAvatarSeed] = useState('Abbos');
  const [uploadedAvatar, setUploadedAvatar] = useState<string | null>(null);
  const [compressingAvatar, setCompressingAvatar] = useState(false);

  const [usernameStatus, setUsernameStatus] = useState<UsernameStatus>('idle');
  const [formError, setFormError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const existing = localStorage.getItem('eko27_user');
    if (existing) setHasExistingProfile(true);
  }, []);

  const cleanUsername = rawUsername.replace(/^@+/, '').trim().toLowerCase();
  const letterCount = (cleanUsername.match(/[a-z]/g) || []).length;
  const hasValidChars = /^[a-z0-9_]*$/.test(cleanUsername);

  // Real-time debounced username validation & Firebase uniqueness check
  useEffect(() => {
    if (!cleanUsername) {
      setUsernameStatus('idle');
      return;
    }

    if (!hasValidChars) {
      setUsernameStatus('invalid');
      return;
    }

    if (letterCount < 5 || cleanUsername.length < 5) {
      setUsernameStatus('too_short');
      return;
    }

    let cancelled = false;
    setUsernameStatus('checking');

    const timer = setTimeout(async () => {
      try {
        const userDocId = `u_${cleanUsername}`;
        const [directSnap, querySnap] = await Promise.all([
          getDoc(doc(db, 'users', userDocId)),
          getDocs(query(collection(db, 'users'), where('usernameLower', '==', cleanUsername), limit(1))),
        ]);

        if (cancelled) return;

        if (directSnap.exists() || !querySnap.empty) {
          setUsernameStatus('taken');
        } else {
          setUsernameStatus('available');
        }
      } catch (err) {
        if (!cancelled) {
          console.error('Username tekshirishda xato:', err instanceof Error ? err.message : String(err));
          setUsernameStatus('error');
        }
      }
    }, 380);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [cleanUsername, hasValidChars, letterCount]);

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormError(null);
    const val = e.target.value.replace(/\s+/g, '').replace(/^@+/, '').toLowerCase();
    if (val.length <= 24) {
      setRawUsername(val);
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFormError(null);
    setCompressingAvatar(true);

    try {
      const compressed = await compressImage(file, 420, 420, 0.8, 140 * 1024);
      setUploadedAvatar(compressed);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setFormError("Galereyadan rasm yuklab bo'lmadi: " + msg);
    } finally {
      setCompressingAvatar(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || compressingAvatar || hasExistingProfile) return;

    const trimmedName = fullName.trim();
    if (trimmedName.length < 2) {
      setFormError('Iltimos, ismingizni kamida 2 ta harf bilan kiriting.');
      return;
    }

    if (!cleanUsername || !hasValidChars) {
      setFormError("Username faqat lotin harflari (a-z), raqamlar (0-9) va _ belgisidan iborat bo'lishi kerak.");
      return;
    }

    if (letterCount < 5 || cleanUsername.length < 5) {
      setFormError('Username eng kamida 5 ta lotin harfidan iborat bo‘lishi shart.');
      return;
    }

    if (usernameStatus === 'taken') {
      setFormError('Bu username allaqachon band qilingan. Iltimos, boshqa username tanlang.');
      return;
    }

    setLoading(true);
    setFormError(null);

    try {
      await onStartCamera();
    } catch {
      // Camera permission optional
    }

    try {
      const userId = `u_${cleanUsername}`;
      const avatarUrl = uploadedAvatar || getPresetAvatarUrl(avatarSeed);

      // Double check query right before atomic transaction
      const existingQuery = await getDocs(
        query(collection(db, 'users'), where('usernameLower', '==', cleanUsername), limit(1))
      );
      if (!existingQuery.empty) {
        setUsernameStatus('taken');
        setFormError('Bu username allaqachon ishlatilgan! Boshqa username kiriting.');
        setLoading(false);
        return;
      }

      const newUser: User = {
        id: userId,
        name: trimmedName,
        username: cleanUsername,
        usernameLower: cleanUsername,
        email: `${cleanUsername}@eko27.uz`,
        avatar: avatarUrl,
        points: 100,
        balance: 0,
        rank: 'Eko-Qadamchi',
        level: 1,
        xp: 0,
        maxXp: 500,
        achievements: [],
        joinedDate: new Date().toISOString().split('T')[0],
      };

      const userPath = `users/${userId}`;
      try {
        await runTransaction(db, async (transaction) => {
          const userRef = doc(db, 'users', userId);
          const snap = await transaction.get(userRef);
          if (snap.exists()) {
            throw new Error('USERNAME_TAKEN');
          }
          transaction.set(userRef, { ...newUser, timestamp: serverTimestamp() });
        });
      } catch (err: any) {
        if (err instanceof Error && err.message === 'USERNAME_TAKEN') {
          setUsernameStatus('taken');
          setFormError('Bu username allaqachon band qilingan! Boshqa username tanlang.');
          setLoading(false);
          return;
        }
        handleFirestoreError(err, OperationType.WRITE, userPath);
      }

      onLoginSuccess(newUser);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Xatolik yuz berdi';
      if (msg.includes('permission-denied')) {
        setFormError("Firebase ruxsatlarida xatolik (Rules). Iltimos administratorga murojaat qiling.");
      } else {
        setFormError("Profil yaratishda xatolik yuz berdi. Internetni tekshirib qayta urinib ko'ring.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (hasExistingProfile) {
    return (
      <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-md" onClick={onClose} />
        <div className="relative bg-white dark:bg-[#0b1218] border border-slate-200 dark:border-white/10 w-full max-w-md rounded-3xl p-8 text-center shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto mb-5">
            <ShieldAlert size={34} />
          </div>
          <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-2">
            Profil mavjud
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
            Siz allaqachon tizimga kirgansiz. Yangi profil ochish uchun avval joriy profildan chiqing.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[48px] py-3 bg-slate-900 dark:bg-emerald-600 text-white rounded-xl font-semibold text-sm hover:opacity-95 transition-opacity"
          >
            Tushunarli
          </button>
        </div>
      </div>
    );
  }

  const currentAvatarPreview = uploadedAvatar || getPresetAvatarUrl(avatarSeed);
  const isSubmitDisabled =
    loading ||
    compressingAvatar ||
    fullName.trim().length < 2 ||
    letterCount < 5 ||
    !hasValidChars ||
    usernameStatus === 'checking' ||
    usernameStatus === 'taken';

  return (
    <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center sm:p-4">
      <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-md" onClick={onClose} />

      <div className="relative bg-white dark:bg-[#0b1218] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-white/10 w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[92svh] overflow-y-auto no-scrollbar">
        {/* Top Header */}
        <div className="sticky top-0 z-20 bg-white/95 dark:bg-[#0b1218]/95 backdrop-blur-md px-6 pt-5 pb-4 border-b border-slate-100 dark:border-white/10 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Profil yaratish
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Ism, takrorlanmas username va rasmingizni kiriting
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors shrink-0"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* 1. GALLERY PHOTO UPLOAD & PRESETS */}
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 border-emerald-500/70 bg-slate-100 dark:bg-slate-900 shadow-lg">
                {compressingAvatar ? (
                  <div className="w-full h-full flex items-center justify-center bg-slate-900/60">
                    <Loader2 className="animate-spin text-emerald-400" size={28} />
                  </div>
                ) : (
                  <img
                    src={currentAvatarPreview}
                    alt="Profil rasmi"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={compressingAvatar}
                aria-label="Galereyadan rasm tanlash"
                className="absolute -bottom-2 -right-2 min-w-[40px] min-h-[40px] px-2.5 rounded-xl bg-emerald-600 text-white shadow-lg border-2 border-white dark:border-[#0b1218] flex items-center justify-center hover:bg-emerald-500 transition-colors"
              >
                <Camera size={17} />
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleGalleryUpload}
              className="hidden"
            />

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={compressingAvatar}
                className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 hover:border-emerald-500/50 transition-colors"
              >
                <Camera size={15} className="text-emerald-500" />
                {uploadedAvatar ? 'Boshqa rasm tanlash' : 'Galereyadan rasm joylash'}
              </button>

              {uploadedAvatar && (
                <button
                  type="button"
                  onClick={() => setUploadedAvatar(null)}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-500/30 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                >
                  <Trash2 size={14} />
                  Olib tashlash
                </button>
              )}
            </div>

            {/* Optional quick avatar presets when no gallery photo is uploaded */}
            {!uploadedAvatar && (
              <div className="w-full">
                <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center mb-2">
                  Yoki tayyor avatarlardan birini tanlang
                </p>
                <div className="grid grid-cols-6 gap-2">
                  {PRESET_AVATARS.map((av) => (
                    <button
                      key={av.seed}
                      type="button"
                      onClick={() => setAvatarSeed(av.seed)}
                      title={av.label}
                      className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                        avatarSeed === av.seed
                          ? 'border-emerald-500 scale-105'
                          : 'border-transparent opacity-65 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={getPresetAvatarUrl(av.seed)}
                        alt={av.label}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 2. FULL NAME INPUT */}
          <div className="space-y-1.5">
            <label
              htmlFor="auth-fullname"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Ismingiz
            </label>
            <div className="relative">
              <UserIcon
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                id="auth-fullname"
                required
                type="text"
                minLength={2}
                maxLength={40}
                placeholder="Masalan: Abbos Aliyev"
                value={fullName}
                onChange={(e) => {
                  setFormError(null);
                  setFullName(e.target.value);
                }}
                className="w-full min-h-[48px] pl-11 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm sm:text-base font-medium text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
          </div>

          {/* 3. UNIQUE USERNAME INPUT (>= 5 LETTERS, FIREBASE VERIFIED) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="auth-username"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Username (takrorlanmas)
              </label>
              <span className="font-mono-num text-[11px] text-slate-400">
                {letterCount}/5 harf
              </span>
            </div>

            <div className="relative">
              <AtSign
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                id="auth-username"
                required
                type="text"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder="abbos_27"
                value={rawUsername}
                onChange={handleUsernameChange}
                className={`w-full min-h-[48px] pl-11 pr-11 py-3 rounded-xl bg-slate-50 dark:bg-white/5 border text-sm sm:text-base font-medium text-slate-900 dark:text-white placeholder:text-slate-400 outline-none transition-colors ${
                  usernameStatus === 'taken' || usernameStatus === 'invalid'
                    ? 'border-rose-500 focus:border-rose-500'
                    : usernameStatus === 'available'
                      ? 'border-emerald-500 focus:border-emerald-500'
                      : 'border-slate-200 dark:border-white/10 focus:border-emerald-500'
                }`}
              />
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                {usernameStatus === 'checking' && (
                  <Loader2 size={18} className="animate-spin text-emerald-500" />
                )}
                {usernameStatus === 'available' && (
                  <CheckCircle2 size={18} className="text-emerald-500" />
                )}
                {(usernameStatus === 'taken' || usernameStatus === 'invalid') && (
                  <AlertCircle size={18} className="text-rose-500" />
                )}
              </div>
            </div>

            {/* Clear Status Feedback Line */}
            <div className="min-h-[20px] text-xs flex items-center gap-1.5">
              {usernameStatus === 'idle' && (
                <span className="text-slate-500 dark:text-slate-400">
                  Kamida 5 ta lotin harfidan iborat bo‘lishi kerak (a-z, 0-9, _)
                </span>
              )}
              {usernameStatus === 'invalid' && (
                <span className="text-rose-500 font-medium">
                  Faqat lotin harflari (a-z), raqamlar (0-9) va _ belgisidan foydalaning
                </span>
              )}
              {usernameStatus === 'too_short' && (
                <span className="text-amber-500 font-medium">
                  Kamida 5 ta lotin harfi bo‘lishi shart (hozir: {letterCount} ta harf)
                </span>
              )}
              {usernameStatus === 'checking' && (
                <span className="text-slate-400">Band emasligi tekshirilmoqda...</span>
              )}
              {usernameStatus === 'available' && (
                <span className="text-emerald-500 font-medium">
                  @{cleanUsername} — bo‘sh, foydalanish mumkin
                </span>
              )}
              {usernameStatus === 'taken' && (
                <span className="text-rose-500 font-medium">
                  @{cleanUsername} allaqachon ishlatilgan — boshqa username kiriting
                </span>
              )}
              {usernameStatus === 'error' && (
                <span className="text-amber-500">
                  Tekshirishda xatolik yuz berdi, yuborishda qayta tekshiriladi
                </span>
              )}
            </div>
          </div>

          {formError && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs sm:text-sm flex items-start gap-2.5">
              <AlertCircle size={17} className="shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitDisabled}
            className="w-full min-h-[50px] py-3.5 px-6 rounded-xl bg-emerald-600 text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2.5 hover:bg-emerald-500 active:scale-[0.99] transition-all disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Saqlanmoqda...
              </>
            ) : (
              <>
                Profilni yaratish
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AuthModal;
