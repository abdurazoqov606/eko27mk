
import React, { useState, useEffect, useRef } from 'react';
import { 
  Moon, Sun, User as UserIcon, Check, 
  ChevronRight, Sparkles, RefreshCw, 
  Palette, Camera, Layout, Send, Handshake, 
  Database, Heart, AtSign, Loader2
} from 'lucide-react';
import { User } from '../types';
import { compressImage } from '../utils/imageCompressor';

interface SettingsProps {
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  accentColor: string;
  setAccentColor: (color: string) => void;
  user: User | null;
  onUpdateProfile: (user: User) => void;
  onLogin: () => void;
}

const ACCENT_COLORS = [
  { id: 'emerald', color: 'bg-emerald-500', name: 'Zumrad' },
  { id: 'blue', color: 'bg-blue-500', name: 'Moviy' },
  { id: 'indigo', color: 'bg-indigo-500', name: 'Siyohrang' },
  { id: 'amber', color: 'bg-amber-500', name: 'Tilla' },
  { id: 'rose', color: 'bg-rose-500', name: 'Pushti' },
];

const Settings: React.FC<SettingsProps> = ({ darkMode, setDarkMode, accentColor, setAccentColor, user, onUpdateProfile, onLogin }) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'appearance' | 'collab' | 'system'>('profile');
  const [editName, setEditName] = useState(user?.name || '');
  const [isUpdating, setIsUpdating] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setEditName(user?.name || '');
  }, [user?.name]);

  const handleProfileUpdate = () => {
    if (!user) return;
    const trimmed = editName.trim();
    if (trimmed.length < 2) {
      setStatusMessage({ type: 'error', text: "Ism kamida 2 ta harfdan iborat bo'lishi kerak." });
      return;
    }
    setIsUpdating(true);
    setStatusMessage(null);
    onUpdateProfile({ ...user, name: trimmed });
    setTimeout(() => {
      setIsUpdating(false);
      setStatusMessage({ type: 'success', text: "Profil ma'lumotlari saqlandi!" });
    }, 300);
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploadingPhoto(true);
    setStatusMessage(null);
    try {
      const compressed = await compressImage(file, 420, 420, 0.8, 140 * 1024);
      onUpdateProfile({ ...user, avatar: compressed });
      setStatusMessage({ type: 'success', text: "Galereyadan rasm yangilandi!" });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : "Rasmni yuklab bo'lmadi",
      });
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const changeAvatar = (seed: string) => {
    if (!user) return;
    onUpdateProfile({ 
      ...user, 
      avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9` 
    });
    setStatusMessage({ type: 'success', text: "Avatar yangilandi!" });
  };

  const openTelegram = () => {
    window.open('https://t.me/vsf911', '_blank');
  };

  return (
    <div className="max-w-5xl mx-auto pt-2 pb-16 animate-fade-in">
      <div className="mb-6 sm:mb-10">
        <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight mb-2 uppercase">Sozlamalar</h2>
        <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 font-medium">Ilovani va profilingizni o'zingizga moslashtiring.</p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 sm:gap-8">
        {/* Sidebar Nav */}
        <div className="lg:col-span-4 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-2.5 sm:gap-3">
           <TabButton active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} icon={<UserIcon size={18} />} label="Profil" />
           <TabButton active={activeTab === 'appearance'} onClick={() => setActiveTab('appearance')} icon={<Palette size={18} />} label="Ko'rinish" />
           <TabButton active={activeTab === 'collab'} onClick={() => setActiveTab('collab')} icon={<Handshake size={18} />} label="Hamkorlik" />
           <TabButton active={activeTab === 'system'} onClick={() => setActiveTab('system')} icon={<Database size={18} />} label="Tizim" />
           
           <div className="p-8 bg-emerald-500/5 rounded-[32px] border border-emerald-500/10 mt-8 hidden lg:block">
              <Sparkles className="text-emerald-500 mb-4" />
              <p className="text-[10px] font-black uppercase text-emerald-600 tracking-widest leading-relaxed">
                 O'zgarishlar real vaqtda qo'llaniladi.
              </p>
           </div>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-8">
           <div className="bg-white dark:bg-slate-900 rounded-[40px] md:rounded-[56px] p-6 md:p-12 shadow-3xl border border-slate-100 dark:border-white/5 transition-all min-h-[500px]">
              
              {activeTab === 'profile' && (
                <div className="space-y-8 animate-in slide-in-from-right-4">
                   {!user ? (
                     <div className="text-center py-20">
                        <UserIcon size={64} className="text-slate-200 dark:text-slate-700 mx-auto mb-6" />
                        <h4 className="text-2xl font-black text-slate-900 dark:text-white mb-6 uppercase italic">Profil yaratilmagan</h4>
                        <button type="button" onClick={onLogin} className="min-h-[48px] px-10 py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold text-base shadow-xl transition-all">
                          Hozir kirish
                        </button>
                     </div>
                   ) : (
                     <>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleGalleryUpload}
                          className="hidden"
                        />

                        <div className="flex flex-col items-center">
                           <button
                             type="button"
                             onClick={() => fileInputRef.current?.click()}
                             disabled={uploadingPhoto}
                             className="relative group cursor-pointer rounded-[40px] focus:outline-none"
                           >
                              {uploadingPhoto ? (
                                <div className="w-36 h-36 rounded-[40px] border-4 border-emerald-500 bg-slate-900/70 flex items-center justify-center">
                                  <Loader2 className="animate-spin text-emerald-400" size={32} />
                                </div>
                              ) : (
                                <img src={user.avatar} className="w-36 h-36 rounded-[40px] border-4 border-emerald-500 shadow-2xl object-cover" alt="Profile" />
                              )}
                              <div className="absolute inset-0 bg-black/45 rounded-[40px] opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                                 <Camera className="text-white" size={30} />
                              </div>
                           </button>

                           <h4 className="mt-6 text-2xl font-black text-slate-900 dark:text-white tracking-tight">{user.name}</h4>
                           <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
                              {user.username && (
                                <span className="px-3.5 py-1 bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1">
                                  <AtSign size={12} className="text-emerald-500" /> {user.username}
                                </span>
                              )}
                              <span className="px-3.5 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs font-bold">
                                {user.rank}
                              </span>
                           </div>

                           <button
                             type="button"
                             onClick={() => fileInputRef.current?.click()}
                             disabled={uploadingPhoto}
                             className="mt-5 min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-emerald-500/15 text-slate-800 dark:text-white text-xs sm:text-sm font-bold transition-colors"
                           >
                             <Camera size={16} className="text-emerald-500" />
                             Galereyadan rasm tanlash
                           </button>
                        </div>

                        <div className="space-y-6 pt-8 border-t border-slate-100 dark:border-white/10">
                           {user.username && (
                             <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block ml-1">
                                  Takrorlanmas username (o'zgarmas)
                                </label>
                                <div className="w-full min-h-[48px] px-4 py-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl font-semibold text-sm text-slate-500 dark:text-slate-400 flex items-center gap-2">
                                  <AtSign size={16} className="text-emerald-500" />
                                  <span>{user.username}</span>
                                </div>
                             </div>
                           )}

                           <div className="space-y-1.5">
                              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block ml-1">Ism-familiyangiz</label>
                              <input
                                value={editName}
                                onChange={e => {
                                  setEditName(e.target.value);
                                  setStatusMessage(null);
                                }}
                                className="w-full min-h-[48px] px-5 py-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl font-bold text-base text-slate-900 dark:text-white outline-none focus:border-emerald-500"
                              />
                           </div>

                           <div className="space-y-3">
                              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block ml-1">Yoki tayyor avatar tanlang</label>
                              <div className="grid grid-cols-6 gap-2.5">
                                 {['Abbos', 'Felix', 'Aneka', 'Zoe', 'Max', 'Luna'].map(seed => (
                                   <button type="button" key={seed} onClick={() => changeAvatar(seed)} className="aspect-square rounded-xl overflow-hidden border-2 border-transparent hover:border-emerald-500 transition-all hover:scale-105 active:scale-95">
                                      <img src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${seed}&backgroundColor=b6e3f4`} alt={seed} className="w-full h-full object-cover" />
                                   </button>
                                 ))}
                              </div>
                           </div>

                           {statusMessage && (
                             <div className={`p-3.5 rounded-xl text-xs sm:text-sm font-semibold ${
                               statusMessage.type === 'success'
                                 ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                                 : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                             }`}>
                               {statusMessage.text}
                             </div>
                           )}

                           <button
                             type="button"
                             onClick={handleProfileUpdate}
                             disabled={isUpdating || uploadingPhoto}
                             className="w-full min-h-[52px] py-4 bg-emerald-600 text-white rounded-2xl font-bold text-base shadow-xl flex items-center justify-center gap-3 hover:bg-emerald-500 transition-all disabled:opacity-50"
                           >
                             {isUpdating ? <RefreshCw className="animate-spin" size={20} /> : <>Saqlash <Check size={20} /></>}
                           </button>
                        </div>
                     </>
                   )}
                </div>
              )}

              {activeTab === 'appearance' && (
                <div className="space-y-12 animate-in slide-in-from-right-4">
                   <div className="space-y-6">
                      <h3 className="text-2xl font-black text-slate-900 dark:text-white italic uppercase tracking-tighter flex items-center gap-3"><Sun size={24} className="text-amber-500" /> Mavzu rejimi</h3>
                      <div className="grid grid-cols-2 gap-6">
                         <ThemeCard active={!darkMode} onClick={() => setDarkMode(false)} icon={<Sun size={32} className="text-amber-500" />} label="Yorqin" />
                         <ThemeCard active={darkMode} onClick={() => setDarkMode(true)} icon={<Moon size={32} className="text-blue-500" />} label="Tungi" />
                      </div>
                   </div>

                   <div className="space-y-6 pt-10 border-t border-slate-50 dark:border-white/5">
                      <h3 className="text-2xl font-black text-slate-900 dark:text-white italic uppercase tracking-tighter flex items-center gap-3"><Layout size={24} className="text-emerald-500" /> Aksent ranglar</h3>
                      <div className="flex flex-wrap gap-4">
                         {ACCENT_COLORS.map(c => (
                           <button type="button" key={c.id} onClick={() => setAccentColor(c.id)} className={`flex items-center gap-3 px-6 py-3 rounded-full border-2 transition-all ${accentColor === c.id ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950' : 'border-slate-50 dark:border-white/5 text-slate-400'}`}>
                              <div className={`w-4 h-4 rounded-full ${c.color}`} />
                              <span className="text-[10px] font-black uppercase tracking-widest">{c.name}</span>
                           </button>
                         ))}
                      </div>
                   </div>
                </div>
              )}

              {activeTab === 'collab' && (
                <div className="space-y-10 animate-in slide-in-from-right-4">
                   <div className="text-center">
                      <div className="w-24 h-24 bg-blue-50 dark:bg-blue-900/20 text-blue-500 rounded-[32px] flex items-center justify-center mx-auto mb-6 shadow-xl">
                         <Heart size={48} fill="currentColor" />
                      </div>
                      <h3 className="text-3xl font-black text-slate-900 dark:text-white italic uppercase tracking-tighter">Hamkorlik Qiling</h3>
                      <p className="text-slate-500 dark:text-slate-400 font-medium mt-4 max-w-sm mx-auto">
                        Eco27 loyihasini kengaytirish, investitsiya kiritish yoki yangi g'oyalar bilan bo'lishish uchun muallif bilan bevosita bog'laning.
                      </p>
                   </div>

                   <div className="bg-slate-50 dark:bg-white/5 p-8 rounded-[40px] border border-slate-100 dark:border-white/5 space-y-6">
                      <div className="flex items-start gap-4">
                         <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm text-emerald-500"><Sparkles size={24} /></div>
                         <div>
                            <h4 className="font-black text-slate-900 dark:text-white text-lg">Innovatsion Takliflar</h4>
                            <p className="text-sm text-slate-500">Ekologiyani yaxshilash bo'yicha har qanday texnologik g'oyani kutib qolamiz.</p>
                         </div>
                      </div>
                      <div className="flex items-start gap-4">
                         <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm text-amber-500"><Heart size={24} /></div>
                         <div>
                            <h4 className="font-black text-slate-900 dark:text-white text-lg">Mablag' Ajratish</h4>
                            <p className="text-sm text-slate-500">Loyiha rivoji uchun homiylik qilish va tabiatga hissa qo'shing.</p>
                         </div>
                      </div>
                   </div>

                   <button 
                     type="button"
                     onClick={openTelegram} 
                     className="w-full py-6 bg-blue-600 text-white rounded-3xl font-black text-xl shadow-2xl flex items-center justify-center gap-4 hover:bg-blue-500 transition-all"
                   >
                     <Send size={26} /> @vsf911 BILAN BOG'LANISH
                   </button>
                   <p className="text-center text-[10px] font-black text-slate-400 uppercase tracking-widest italic">
                     Javob berish vaqti: 24 soat ichida
                   </p>
                </div>
              )}

              {activeTab === 'system' && (
                <div className="space-y-10 animate-in slide-in-from-right-4">
                   <h3 className="text-2xl font-black text-slate-900 dark:text-white italic uppercase tracking-tighter">Tizim haqida</h3>
                   
                   <div className="grid grid-cols-2 gap-4">
                      <div className="p-8 bg-slate-50 dark:bg-white/5 rounded-[32px] border border-slate-100 dark:border-white/5">
                         <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ilova versiyasi</span>
                         <h4 className="text-2xl font-black text-slate-900 dark:text-white mt-2">v2.7.0 <span className="text-emerald-500">PRO</span></h4>
                      </div>
                      <div className="p-8 bg-slate-50 dark:bg-white/5 rounded-[32px] border border-slate-100 dark:border-white/5">
                         <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ma'lumotlar hajmi</span>
                         <h4 className="text-2xl font-black text-slate-900 dark:text-white mt-2">1.2 MB</h4>
                      </div>
                   </div>
                </div>
              )}

           </div>
        </div>
      </div>
    </div>
  );
};

const TabButton = ({ active, onClick, icon, label }: any) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-full min-h-[48px] flex items-center justify-between px-4 py-3.5 sm:p-5 rounded-2xl font-bold transition-all ${
      active
      ? 'bg-slate-900 dark:bg-emerald-600 text-white shadow-lg'
      : 'bg-white dark:bg-white/5 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/10'
    }`}
  >
    <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
       {icon}
       <span className="text-xs sm:text-sm uppercase tracking-tight truncate">{label}</span>
    </div>
    <ChevronRight size={16} className={`hidden lg:block shrink-0 ${active ? 'opacity-100' : 'opacity-0'}`} />
  </button>
);

const ThemeCard = ({ active, onClick, icon, label }: any) => (
  <button 
    onClick={onClick}
    className={`p-10 rounded-[40px] border-4 transition-all flex flex-col items-center justify-center gap-6 ${
      active ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950' : 'border-slate-50 dark:border-white/5 bg-slate-50 dark:bg-white/5'
    }`}
  >
    <div className="p-6 bg-white dark:bg-slate-800 rounded-3xl shadow-xl">{icon}</div>
    <span className="font-black text-slate-900 dark:text-white uppercase text-xs tracking-widest">{label}</span>
  </button>
);

export default Settings;
