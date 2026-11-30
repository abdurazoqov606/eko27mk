import React, { useRef, useState } from 'react';
import { AppSection, User } from '../types';
import {
  Trophy,
  LogOut,
  TrendingUp,
  Calendar,
  Zap,
  User as UserIcon,
  CheckCircle2,
  Clock,
  Settings as SettingsIcon,
  Camera,
  Sparkles,
  AtSign,
  Loader2,
  Wallet,
} from 'lucide-react';
import { compressImage } from '../utils/imageCompressor';

interface ProfileProps {
  user: User | null;
  onLogout: () => void;
  onNavigate: (section: AppSection) => void;
  onUpdate: (user: User) => void;
  onLogin?: () => void;
}

const MOCK_ACTIVITY = [
  { id: 1, action: "Toza Hudud 27", detail: "Isbot yuklandi", date: "Bugun", status: "Checking", points: "+50" },
  { id: 2, action: "Daraxt ekish", detail: "Eko-aksiya", date: "Kecha", status: "Verified", points: "+100" },
  { id: 3, action: "Eko-Quiz", detail: "90% natija", date: "2 kun avval", status: "Verified", points: "+20" },
];

const Profile: React.FC<ProfileProps> = ({ user, onLogout, onNavigate, onUpdate, onLogin }) => {
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setPhotoError(null);
    setUploadingPhoto(true);
    try {
      const compressed = await compressImage(file, 420, 420, 0.8, 140 * 1024);
      onUpdate({ ...user, avatar: compressed });
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : "Rasmni yuklab bo'lmadi");
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  if (!user) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center flex-col animate-fade-in text-center p-6">
        <div className="w-24 h-24 bg-slate-100 dark:bg-white/5 rounded-3xl flex items-center justify-center mb-6 border border-slate-200 dark:border-white/10">
          <UserIcon size={44} className="text-slate-400" />
        </div>
        <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight mb-3">
          Shaxsingizni tasdiqlang
        </h2>
        <p className="text-slate-500 dark:text-slate-400 font-medium mb-8 max-w-sm text-sm md:text-base">
          Eko-yutuqlaringizni saqlash, takrorlanmas username olish va reytingda qatnashish uchun profil yarating.
        </p>
        <button
          type="button"
          onClick={onLogin}
          className="min-h-[52px] px-10 py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold text-base md:text-lg shadow-xl transition-all active:scale-95"
        >
          Kirish / Profil yaratish
        </button>
      </div>
    );
  }

  const displayHandle = user.username ? `@${user.username}` : user.email;

  return (
    <div className="max-w-7xl mx-auto animate-fade-in pb-16 lg:pb-8 pt-2">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleAvatarUpload}
        className="hidden"
      />

      {/* 1. Header Card */}
      <div className="bg-white dark:bg-slate-900 rounded-[36px] md:rounded-[48px] overflow-hidden border border-slate-100 dark:border-white/10 shadow-xl mb-8">
        <div className="h-36 md:h-52 bg-slate-900 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/40 via-emerald-900/40 to-slate-950" />
          <div className="absolute top-4 right-4 md:bottom-6 md:top-auto md:right-6 flex gap-3 z-10">
            <button
              type="button"
              onClick={() => onNavigate(AppSection.SETTINGS)}
              aria-label="Sozlamalar"
              className="min-w-[44px] min-h-[44px] p-3 bg-white/10 backdrop-blur-xl rounded-xl text-white hover:bg-white/20 transition-all border border-white/15 flex items-center justify-center"
            >
              <SettingsIcon size={20} />
            </button>
          </div>
        </div>

        <div className="px-6 md:px-12 pb-8 -mt-16 md:-mt-20 relative z-10 flex flex-col md:flex-row md:items-end gap-5 md:gap-8">
          <div className="relative w-32 h-32 md:w-44 md:h-44 shrink-0">
            <div className="w-full h-full rounded-[32px] md:rounded-[40px] border-[6px] border-white dark:border-slate-900 shadow-2xl overflow-hidden bg-slate-100 dark:bg-slate-800">
              {uploadingPhoto ? (
                <div className="w-full h-full flex items-center justify-center bg-slate-900/60">
                  <Loader2 className="animate-spin text-emerald-400" size={28} />
                </div>
              ) : (
                <img
                  src={user.avatar}
                  className="w-full h-full object-cover"
                  alt={user.name}
                />
              )}
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingPhoto}
              aria-label="Galereyadan rasm yangilash"
              className="absolute -bottom-1 -right-1 min-w-[42px] min-h-[42px] bg-emerald-600 hover:bg-emerald-500 text-white p-2.5 rounded-xl shadow-xl border-[3px] border-white dark:border-slate-900 transition-transform active:scale-95 flex items-center justify-center"
            >
              <Camera size={18} />
            </button>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2.5 mb-2">
              <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight truncate">
                {user.name}
              </h2>
              <div
                className="w-7 h-7 bg-emerald-500 text-white rounded-full flex items-center justify-center shrink-0"
                title="Tasdiqlangan profil"
              >
                <CheckCircle2 size={16} />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold">
              <span className="px-3.5 py-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl border border-emerald-500/20 flex items-center gap-1.5">
                <AtSign size={13} /> {displayHandle.replace(/^@/, '')}
              </span>
              <span className="px-3.5 py-1.5 bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 rounded-xl flex items-center gap-1.5">
                <TrendingUp size={13} className="text-emerald-500" /> {user.rank}
              </span>
            </div>
            {photoError && (
              <p className="mt-2 text-xs text-rose-500 font-medium">{photoError}</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Left Column: Stats & XP */}
        <div className="lg:col-span-4 space-y-8">
          {/* Level & XP Card */}
          <div className="bg-white dark:bg-slate-900 rounded-[36px] p-8 shadow-xl border border-slate-100 dark:border-white/5 relative overflow-hidden transition-colors">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full -mr-16 -mt-16" />
            <h3 className="text-lg font-black text-slate-900 dark:text-white mb-6 flex items-center gap-2.5">
              <Zap className="text-emerald-500" size={20} /> Eko-Daraja
            </h3>
            <div className="flex items-center justify-between mb-4">
              <span className="text-5xl font-black text-emerald-600 tracking-tighter font-mono-num">
                {user.level}
              </span>
              <div className="text-right">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Keyingi daraja</div>
                <div className="text-lg font-black text-slate-800 dark:text-white font-mono-num">{user.level + 1}</div>
              </div>
            </div>
            <div className="space-y-2.5">
              <div className="h-3.5 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all duration-1000"
                  style={{ width: `${Math.min(100, (user.xp / Math.max(1, user.maxXp)) * 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] font-bold uppercase text-slate-400 tracking-wider font-mono-num">
                <span>{user.xp} XP</span>
                <span>{user.maxXp} XP</span>
              </div>
            </div>
          </div>

          {/* Wallet Card */}
          <div className="bg-slate-900 rounded-[36px] p-8 text-white shadow-2xl relative overflow-hidden border border-white/5">
            <div className="flex justify-between items-start mb-8 relative z-10">
              <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Wallet size={24} />
              </div>
            </div>
            <div className="relative z-10">
              <p className="text-slate-400 font-bold uppercase text-[11px] tracking-widest mb-1.5">
                Eko-Hamyon Balansi
              </p>
              <h3 className="text-4xl font-black mb-2 tracking-tight font-mono-num">
                {user.balance.toLocaleString()} <span className="text-emerald-500 text-xl">so'm</span>
              </h3>
              <p className="text-emerald-400/90 text-xs font-semibold flex items-center gap-1.5">
                <Sparkles size={13} /> Eko-faollik mukofoti
              </p>
            </div>
          </div>

          {/* Achievements List */}
          <div className="bg-white dark:bg-slate-900 rounded-[36px] p-8 shadow-xl border border-slate-100 dark:border-white/5 transition-colors">
            <h4 className="text-lg font-black text-slate-900 dark:text-white mb-6 flex items-center gap-2.5">
              <Trophy size={20} className="text-amber-500" /> Kolleksiya
            </h4>
            <div className="grid grid-cols-4 gap-3">
              {(user.achievements || []).map((ach) => (
                <div
                  key={ach.id}
                  className="aspect-square bg-slate-50 dark:bg-white/5 rounded-2xl flex items-center justify-center text-2xl shadow-inner border border-transparent hover:border-emerald-200"
                  title={`${ach.name} - ${ach.date}`}
                >
                  {ach.icon}
                </div>
              ))}
              {[...Array(Math.max(0, 4 - (user.achievements?.length || 0)))].map((_, i) => (
                <div
                  key={i}
                  className="aspect-square bg-slate-50 dark:bg-white/5 rounded-2xl flex items-center justify-center text-slate-300 dark:text-slate-700 border border-dashed border-slate-200 dark:border-white/10 text-sm"
                >
                  —
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: History & Logout */}
        <div className="lg:col-span-8 space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
            <StatCard
              icon={<Zap className="text-amber-500" size={22} />}
              label="Jami ball"
              value={user.points}
              color="bg-amber-50 dark:bg-amber-900/10"
            />
            <StatCard
              icon={<TrendingUp className="text-emerald-500" size={22} />}
              label="Daraja"
              value={`#${user.level}`}
              color="bg-emerald-50 dark:bg-emerald-900/10"
            />
            <StatCard
              icon={<Calendar className="text-blue-500" size={22} />}
              label="A'zo bo'ldi"
              value={user.joinedDate || 'Bugun'}
              color="bg-blue-50 dark:bg-blue-900/10"
            />
          </div>

          {/* Activity History */}
          <div className="bg-white dark:bg-slate-900 rounded-[36px] p-6 md:p-10 shadow-xl border border-slate-100 dark:border-white/5 transition-colors">
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Harakatlar Tarixi
              </h4>
            </div>
            <div className="space-y-4">
              {MOCK_ACTIVITY.map((act) => (
                <div
                  key={act.id}
                  className="flex items-center justify-between p-4 md:p-5 bg-slate-50 dark:bg-white/5 rounded-2xl border border-transparent hover:border-emerald-500/20 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                        act.status === 'Verified'
                          ? 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : 'bg-amber-100 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {act.status === 'Verified' ? <CheckCircle2 size={22} /> : <Clock size={22} />}
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white text-base leading-snug">
                        {act.action}
                      </div>
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                        {act.detail} • {act.date}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-lg font-black text-emerald-600 dark:text-emerald-400 font-mono-num">
                      {act.points}
                    </div>
                    <div className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                      ball
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Logout Button */}
          <button
            type="button"
            onClick={onLogout}
            className="w-full min-h-[56px] py-4 bg-rose-50 dark:bg-rose-900/15 text-rose-600 dark:text-rose-400 rounded-2xl font-bold text-base md:text-lg flex items-center justify-center gap-3 hover:bg-rose-600 hover:text-white transition-all border border-rose-200 dark:border-rose-500/20"
          >
            <LogOut size={22} /> Tizimdan chiqish
          </button>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, color }: any) => (
  <div
    className={`${color} p-6 rounded-3xl border border-white dark:border-white/5 shadow-sm flex flex-col items-center text-center transition-all`}
  >
    <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-3 shadow-sm">
      {icon}
    </div>
    <p className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 tracking-wider mb-1">
      {label}
    </p>
    <h5 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white tracking-tight font-mono-num">
      {value}
    </h5>
  </div>
);

export default Profile;