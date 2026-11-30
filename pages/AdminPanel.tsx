
import React, { useState, useEffect, useRef } from 'react';
import { db } from '../firebase';
import { collection, onSnapshot, doc, setDoc, addDoc, updateDoc, deleteDoc, query, orderBy, serverTimestamp, limit } from 'firebase/firestore';
import { ContestConfig, EcoArticle, GameItem, RedBookConfig, NatureReserve, ContestSubmission, EcoVideo, MonitoringSnap } from '../types';
import { compressImage } from '../utils/imageCompressor';
import AdminFaceScanner from '../components/AdminFaceScanner';
import { 
  Lock, Trophy, LayoutDashboard, Save, Newspaper, BookOpen, Trash2, Edit3,
  Loader2, Image as ImageIcon, Gamepad2, X, Book, Leaf, MapPin, Terminal, Upload, Camera, Users, Phone, Heart, Link as LinkIcon, FileText, Video,
  Eye, EyeOff, Download, Search, RefreshCw, CheckCircle2, Clock, Calendar, ShieldCheck, Filter, Grid, List
} from 'lucide-react';

interface AdminPanelProps {
  isAuthenticated: boolean;
  onAuthenticate: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ isAuthenticated, onAuthenticate }) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [faceVerified, setFaceVerified] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [confirmBiometricReset, setConfirmBiometricReset] = useState(false);
  const [biometricNotice, setBiometricNotice] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'contest' | 'news' | 'library' | 'games' | 'red_book' | 'reserves' | 'videos' | 'monitoring'>('news');
  const [contestSubTab, setContestSubTab] = useState<'settings' | 'submissions'>('submissions');
  const [loading, setLoading] = useState(false);
  const [isHacking, setIsHacking] = useState(false);
  const [hackText, setHackText] = useState('INITIALIZING...');
  
  const loginAudioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Monitoring States
  const [monitoringSnaps, setMonitoringSnaps] = useState<MonitoringSnap[]>([]);
  const [monitoringSearch, setMonitoringSearch] = useState('');
  const [monitoringFilter, setMonitoringFilter] = useState<'all' | 'chat' | 'profile'>('all');
  const [monitoringViewMode, setMonitoringViewMode] = useState<'grid' | 'table'>('grid');
  const [selectedSnapForModal, setSelectedSnapForModal] = useState<MonitoringSnap | null>(null);
  const [isClearingSnaps, setIsClearingSnaps] = useState(false);

  // Form States
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newItem, setNewItem] = useState<any>({
    title: '',
    excerpt: '',
    content: '',
    image: '',
    category: 'Yangiliklar',
    date: new Date().toISOString().split('T')[0],
    url: '',
    videoUrl: '',
    description: ''
  });
  
  const [contestConfig, setContestConfig] = useState<ContestConfig>({
    title: '27',
    description: 'Hududni tozalang, rasmga tushing va yuting!',
    prizes: [
      { rank: "1-o'rin", amount: "2 000 000", bonus: "Oltin mukofot" },
      { rank: "2-o'rin", amount: "700 000", bonus: "Kumush mukofot" },
      { rank: "3-o'rin", amount: "500 000", bonus: "Bronza mukofot" }
    ]
  });

  const [redBookConfig, setRedBookConfig] = useState<RedBookConfig>({
    history: '',
    updates: '',
    plantsPdfUrl: '',
    animalsPdfUrl: '',
    lastUpdated: '2024'
  });
  
  const [news, setNews] = useState<EcoArticle[]>([]);
  const [library, setLibrary] = useState<EcoArticle[]>([]);
  const [games, setGames] = useState<GameItem[]>([]);
  const [reserves, setReserves] = useState<NatureReserve[]>([]);
  const [videos, setVideos] = useState<EcoVideo[]>([]);
  const [contestSubmissions, setContestSubmissions] = useState<ContestSubmission[]>([]);
  
  useEffect(() => {
    if (!isAuthenticated) return;

    const unsubNews = onSnapshot(query(collection(db, "news"), orderBy("timestamp", "desc")), (s) => setNews(s.docs.map(d => ({ id: d.id, ...d.data() } as EcoArticle))));
    const unsubLib = onSnapshot(query(collection(db, "library"), orderBy("timestamp", "desc")), (s) => setLibrary(s.docs.map(d => ({ id: d.id, ...d.data() } as EcoArticle))));
    const unsubGames = onSnapshot(query(collection(db, "games"), orderBy("timestamp", "desc")), (s) => setGames(s.docs.map(d => ({ id: d.id, ...d.data() } as GameItem))));
    const unsubReserves = onSnapshot(query(collection(db, "nature_reserves"), orderBy("timestamp", "desc")), (s) => setReserves(s.docs.map(d => ({ id: d.id, ...d.data() } as NatureReserve))));
    const unsubVideos = onSnapshot(query(collection(db, "video_guides"), orderBy("timestamp", "desc")), (s) => setVideos(s.docs.map(d => ({ id: d.id, ...d.data() } as EcoVideo))));
    const unsubContestSub = onSnapshot(query(collection(db, "contest_submissions"), orderBy("likes", "desc")), (s) => {
      setContestSubmissions(s.docs.map(d => ({ id: d.id, ...d.data() } as ContestSubmission)));
    });
    const unsubMonitoring = onSnapshot(query(collection(db, "monitoring_snaps"), orderBy("timestamp", "desc"), limit(250)), (s) => {
      setMonitoringSnaps(s.docs.map(d => ({ id: d.id, ...d.data() } as MonitoringSnap)));
    });
    
    onSnapshot(doc(db, "settings", "contest_config"), (d) => { if (d.exists()) setContestConfig(d.data() as ContestConfig); });
    onSnapshot(doc(db, "settings", "red_book_config"), (d) => { if (d.exists()) setRedBookConfig(d.data() as RedBookConfig); });

    return () => {
      unsubNews(); unsubLib(); unsubGames(); unsubReserves(); unsubVideos(); unsubContestSub(); unsubMonitoring();
    };
  }, [isAuthenticated]);

  const handleDeleteSnap = async (snapId: string) => {
    if (!window.confirm("Ushbu monitoring suratini o'chirishni tasdiqlaysizmi?")) return;
    try {
      await deleteDoc(doc(db, "monitoring_snaps", snapId));
      if (selectedSnapForModal?.id === snapId) {
        setSelectedSnapForModal(null);
      }
    } catch (err: any) {
      console.error("Snap o'chirishda xatolik:", err?.message || String(err));
      alert("O'chirishda xatolik yuz berdi!");
    }
  };

  const handleClearAllSnaps = async () => {
    if (!window.confirm("DIQQAT: Barcha monitoring suratlarini o'chirishni tasdiqlaysizmi? Bu amalni qaytarib bo'lmaydi!")) return;
    setIsClearingSnaps(true);
    try {
      for (const snap of monitoringSnaps) {
        await deleteDoc(doc(db, "monitoring_snaps", snap.id));
      }
      setSelectedSnapForModal(null);
    } catch (err: any) {
      console.error("Tozalashda xatolik:", err?.message || String(err));
      alert("Tozalashda xatolik yuz berdi!");
    } finally {
      setIsClearingSnaps(false);
    }
  };

  const formatSnapTime = (timestamp: any) => {
    if (!timestamp) return "Vaqt noma'lum";
    try {
      const d = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return d.toLocaleString('uz-UZ', { 
        day: '2-digit', 
        month: 'short', 
        year: 'numeric',
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit' 
      });
    } catch (e) {
      return "Hozirgina";
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const compressed = await compressImage(file, 1080, 1080, 0.72, 500 * 1024);
        setNewItem({ ...newItem, image: compressed });
      } catch (err: any) {
        alert("Rasm yuklashda xatolik yuz berdi: " + (err?.message || "Qayta urinib ko'ring"));
      }
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (password === '20102010Abbos') {
      setIsHacking(true);
      if (loginAudioRef.current) {
        loginAudioRef.current.currentTime = 0;
        loginAudioRef.current.play().catch(() => {});
      }
      const phrases = ['BIOMETRIC MATCH: ABBOS', 'BYPASSING SECURITY...', 'ACCESS GRANTED: ROOT'];
      let i = 0;
      const interval = setInterval(() => { if (i < phrases.length) { setHackText(phrases[i]); i++; } }, 800);
      setTimeout(() => { clearInterval(interval); setIsHacking(false); onAuthenticate(); }, 3200);
    } else {
      setAuthError("ACCESS DENIED: Noto'g'ri maxfiy kod!");
    }
  };

  const handleSaveItem = async () => {
    if (!newItem.title) return alert("Sarlavha kerak!");
    setLoading(true);
    let colName = "";
    switch(activeTab) {
      case 'news': colName = "news"; break;
      case 'library': colName = "library"; break;
      case 'games': colName = "games"; break;
      case 'reserves': colName = "nature_reserves"; break;
      case 'videos': colName = "video_guides"; break;
    }
    
    try {
      if (editingId) {
        await updateDoc(doc(db, colName, editingId), { ...newItem, updatedAt: serverTimestamp() });
      } else {
        await addDoc(collection(db, colName), { ...newItem, timestamp: serverTimestamp() });
      }
      resetForm();
      alert("Muvaffaqiyatli saqlandi!");
    } catch (e) { alert("Xato!"); }
    setLoading(false);
  };

  const handleSaveContestConfig = async () => {
    setLoading(true);
    try {
      await setDoc(doc(db, "settings", "contest_config"), contestConfig);
      alert("Tanlov sozlamalari yangilandi!");
    } catch (e) { alert("Xato!"); }
    setLoading(false);
  };

  const handleSaveRedBookConfig = async () => {
    setLoading(true);
    try {
      await setDoc(doc(db, "settings", "red_book_config"), redBookConfig);
      alert("Qizil Kitob sozlamalari saqlandi!");
    } catch (e) { alert("Xato!"); }
    setLoading(false);
  };

  const resetForm = () => {
    setEditingId(null);
    setNewItem({ title: '', excerpt: '', content: '', image: '', category: 'Yangiliklar', date: new Date().toISOString().split('T')[0], url: '', videoUrl: '', description: '' });
  };

  const startEdit = (item: any) => {
    setEditingId(item.id);
    setNewItem({ ...item });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("O'chirilsinmi?")) return;
    let colName = "";
    switch(activeTab) {
      case 'news': colName = "news"; break;
      case 'library': colName = "library"; break;
      case 'games': colName = "games"; break;
      case 'reserves': colName = "nature_reserves"; break;
      case 'videos': colName = "video_guides"; break;
    }
    await deleteDoc(doc(db, colName, id));
  };

  const handleDeleteSubmission = async (id: string) => {
    if (!window.confirm("Ushbu ishtirokchini o'chirishni xohlaysizmi?")) return;
    try {
      await deleteDoc(doc(db, "contest_submissions", id));
      alert("O'chirildi!");
    } catch (e) { alert("Xatolik!"); }
  };

  const getActiveList = () => {
    switch (activeTab) {
      case 'news': return news;
      case 'library': return library;
      case 'games': return games;
      case 'reserves': return reserves;
      case 'videos': return videos;
      default: return [];
    }
  };

  return (
    <div className="animate-fade-in pb-20 pt-2">
      <audio ref={loginAudioRef} src="https://raw.githubusercontent.com/abdurazoqov606/Mus/main/b1859765.mp3" preload="auto" />

      {isHacking && (
        <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-black px-6">
          <Terminal size={88} className="text-emerald-500 animate-pulse mb-6" />
          <p className="text-emerald-400 font-mono text-base sm:text-lg tracking-widest text-center">{hackText}</p>
        </div>
      )}

      {!isAuthenticated ? (
        <div className="min-h-[75vh] flex items-center justify-center px-2">
          {!faceVerified ? (
            <AdminFaceScanner onVerified={() => setFaceVerified(true)} />
          ) : (
            <div className="w-full max-w-md bg-[#050a0e] rounded-3xl p-6 sm:p-9 text-center border border-emerald-500/30 shadow-[0_0_50px_rgba(16,185,129,0.12)]">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto mb-5 text-emerald-400">
                <Lock size={28} />
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 font-mono-num text-[11px] mb-3">
                <CheckCircle2 size={13} /> YUZ TASDIQLANDI
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white mb-6 uppercase tracking-tight">
                ADMIN TERMINAL ACCESS
              </h2>
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Maxfiy kodni kiriting..."
                    autoFocus
                    className="w-full min-h-[52px] pl-5 pr-12 py-3.5 bg-white/5 border border-emerald-500/25 rounded-2xl text-white placeholder:text-slate-500 outline-none focus:border-emerald-500 text-center font-bold tracking-wider"
                    value={password}
                    onChange={e => {
                      setPassword(e.target.value);
                      setAuthError(null);
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(v => !v)}
                    aria-label="Kodni ko'rsatish"
                    className="absolute right-3 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-400 hover:text-emerald-400"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {authError && (
                  <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-mono-num">
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[50px] py-3.5 bg-emerald-600 text-white rounded-2xl font-bold text-sm uppercase tracking-wider shadow-xl hover:bg-emerald-500 transition-all"
                >
                  Tizimga kirish
                </button>
              </form>
            </div>
          )}
        </div>
      ) : (
        <div className="max-w-6xl mx-auto">
          <div className="mb-6 md:mb-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 md:gap-6">
            <div className="flex items-center justify-between w-full lg:w-auto gap-3.5">
              <div className="flex items-center gap-3.5">
                <div className="p-3 bg-emerald-600 text-white rounded-2xl shadow-lg"><LayoutDashboard size={22} /></div>
                <h2 className="text-2xl sm:text-3xl font-black italic uppercase tracking-tight text-slate-900 dark:text-white">Boshqaruv <span className="text-emerald-600">Paneli</span></h2>
              </div>
              {!confirmBiometricReset ? (
                <button
                  type="button"
                  onClick={() => {
                    setConfirmBiometricReset(true);
                    setBiometricNotice(null);
                  }}
                  className="min-h-[40px] px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-rose-500/15 text-slate-700 dark:text-slate-200 hover:text-rose-500 text-[11px] font-bold flex items-center gap-1.5 transition-colors shrink-0"
                  title="Saqlangan yuzni yangilash"
                >
                  <RefreshCw size={14} /> <span className="hidden sm:inline">Yuzni yangilash</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await deleteDoc(doc(db, 'settings', 'admin_biometric'));
                        setFaceVerified(false);
                        setConfirmBiometricReset(false);
                        setBiometricNotice("Saqlangan yuz o'chirildi. Keyingi kirishda yangi yuz saqlanadi.");
                      } catch {
                        setConfirmBiometricReset(false);
                        setBiometricNotice("Yuzni o'chirishda xatolik yuz berdi.");
                      }
                    }}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold"
                  >
                    Tasdiqlash
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmBiometricReset(false)}
                    className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-200 text-[11px] font-bold"
                  >
                    Bekor
                  </button>
                </div>
              )}
            </div>
            {biometricNotice && (
              <div className="w-full px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                {biometricNotice}
              </div>
            )}
            <div className="w-full lg:w-auto flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-white dark:bg-slate-900 p-2 rounded-2xl shadow-lg border border-slate-100 dark:border-white/10">
               <AdminTab active={activeTab === 'news'} onClick={() => {resetForm(); setActiveTab('news');}} icon={<Newspaper size={16} />} label="Yangilik" />
               <AdminTab active={activeTab === 'videos'} onClick={() => {resetForm(); setActiveTab('videos');}} icon={<Video size={16} />} label="Video" />
               <AdminTab active={activeTab === 'library'} onClick={() => {resetForm(); setActiveTab('library');}} icon={<BookOpen size={16} />} label="Kutubxona" />
               <AdminTab active={activeTab === 'games'} onClick={() => {resetForm(); setActiveTab('games');}} icon={<Gamepad2 size={16} />} label="O'yin" />
               <AdminTab active={activeTab === 'contest'} onClick={() => setActiveTab('contest')} icon={<Trophy size={16} />} label="Tanlov" />
               <AdminTab active={activeTab === 'red_book'} onClick={() => setActiveTab('red_book')} icon={<Book size={16} />} label="Qizil Kitob" />
               <AdminTab active={activeTab === 'reserves'} onClick={() => setActiveTab('reserves')} icon={<MapPin size={16} />} label="Hudud" />
               <AdminTab active={activeTab === 'monitoring'} onClick={() => {resetForm(); setActiveTab('monitoring');}} icon={<Camera size={16} />} label="Monitoring" badge={monitoringSnaps.length} />
            </div>
          </div>

          <div className="bg-white text-slate-900 rounded-3xl md:rounded-[44px] p-4 sm:p-8 md:p-10 shadow-2xl border border-slate-100 transition-all">
            {activeTab === 'contest' ? (
              <div className="space-y-12 animate-in slide-in-from-bottom-4">
                 <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 pb-8 gap-6">
                    <div className="flex items-center gap-4">
                       <Trophy className="text-amber-500" size={32} />
                       <h3 className="text-3xl font-black italic uppercase text-slate-900">Tanlov Boshqaruvi</h3>
                    </div>
                    <div className="flex gap-2 bg-slate-100 p-1.5 rounded-[20px]">
                       <button onClick={() => setContestSubTab('submissions')} className={`px-6 py-2.5 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${contestSubTab === 'submissions' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>Ishtirokchilar ({contestSubmissions.length})</button>
                       <button onClick={() => setContestSubTab('settings')} className={`px-6 py-2.5 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${contestSubTab === 'settings' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>Qoidalar & Narxlar</button>
                    </div>
                 </div>

                 {contestSubTab === 'settings' ? (
                   <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
                      <div className="grid gap-8">
                         <div>
                           <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-4 mb-2">Tanlov nomi</label>
                           <input value={contestConfig.title} onChange={e => setContestConfig({...contestConfig, title: e.target.value})} className="w-full p-6 bg-slate-50 rounded-[28px] outline-none font-bold" />
                         </div>
                         <div>
                           <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-4 mb-2">Tanlov tavsifi (Qoidalar)</label>
                           <textarea value={contestConfig.description} onChange={e => setContestConfig({...contestConfig, description: e.target.value})} className="w-full p-6 bg-slate-50 rounded-[28px] h-32 outline-none font-medium italic" />
                         </div>
                         <div className="grid md:grid-cols-3 gap-6">
                            {(contestConfig.prizes || []).map((prize, idx) => (
                              <div key={idx} className="p-8 bg-slate-50 rounded-[32px] border border-slate-100">
                                 <h4 className="font-black text-emerald-600 mb-4">{prize.rank}</h4>
                                 <input value={prize.amount} onChange={e => {
                                    const newPrizes = [...(contestConfig.prizes || [])];
                                    newPrizes[idx].amount = e.target.value;
                                    setContestConfig({...contestConfig, prizes: newPrizes});
                                 }} className="w-full p-4 bg-white rounded-xl mb-3 outline-none font-bold" placeholder="Summa..." />
                                 <input value={prize.bonus} onChange={e => {
                                    const newPrizes = [...(contestConfig.prizes || [])];
                                    newPrizes[idx].bonus = e.target.value;
                                    setContestConfig({...contestConfig, prizes: newPrizes});
                                 }} className="w-full p-4 bg-white rounded-xl outline-none text-xs" placeholder="Bonus matni..." />
                              </div>
                            ))}
                         </div>
                      </div>
                      <button onClick={handleSaveContestConfig} disabled={loading} className="w-full py-6 bg-slate-900 text-white rounded-[32px] font-black text-xl shadow-2xl hover:bg-emerald-600 transition-all">{loading ? <Loader2 className="animate-spin mx-auto" /> : "TANLOVNI YANGILASH"}</button>
                   </div>
                 ) : (
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-left-4">
                      {contestSubmissions.length === 0 ? (
                        <div className="col-span-full py-20 text-center bg-slate-50 rounded-[40px] border-2 border-dashed border-slate-200">
                           <p className="text-slate-400 font-black uppercase tracking-widest italic">Hozircha ishtirokchilar yo'q</p>
                        </div>
                      ) : (
                        contestSubmissions.map((sub, idx) => (
                          <div key={sub.id} className="bg-white rounded-[40px] overflow-hidden border border-slate-100 shadow-lg group relative flex flex-col">
                             <div className="h-64 relative overflow-hidden bg-slate-100">
                                <img src={sub.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />
                                <div className="absolute top-4 left-4 px-4 py-1.5 bg-black/40 backdrop-blur-md rounded-full text-white text-[10px] font-black">#{idx + 1} REYTINGDA</div>
                             </div>
                             <div className="p-8 flex flex-col flex-grow">
                                <h4 className="font-black text-slate-900 text-xl mb-4 italic truncate uppercase">{sub.fullName}</h4>
                                <div className="space-y-3 mb-8">
                                   <div className="flex items-center gap-3 text-slate-500 font-bold text-sm"><Phone size={16} className="text-emerald-500" /> {sub.phone}</div>
                                   <div className="flex items-center gap-3 text-slate-500 font-bold text-sm"><Heart size={16} className="text-rose-500" /> {sub.likes} ovoz</div>
                                </div>
                                <button onClick={() => handleDeleteSubmission(sub.id)} className="w-full py-4 bg-rose-50 text-rose-600 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-rose-600 hover:text-white transition-all shadow-sm"><Trash2 size={16} /> Ishtirokchini o'chirish</button>
                             </div>
                          </div>
                        ))
                      )}
                   </div>
                 )}
              </div>
            ) : activeTab === 'red_book' ? (
               <div className="space-y-12 animate-in slide-in-from-bottom-4">
                  <div className="flex items-center gap-4 border-b border-slate-100 pb-8">
                     <Book className="text-rose-600" size={32} />
                     <h3 className="text-3xl font-black italic uppercase text-slate-900">Qizil Kitob Boshqaruvi</h3>
                  </div>

                  <div className="grid gap-10">
                     <div className="grid md:grid-cols-2 gap-8">
                        <div>
                           <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-4 mb-2">Tarixi va Maqsadi (Matn)</label>
                           <textarea value={redBookConfig.history} onChange={e => setRedBookConfig({...redBookConfig, history: e.target.value})} className="w-full p-6 bg-slate-50 rounded-[28px] h-48 outline-none font-medium italic shadow-inner" placeholder="Qizil kitob tarixi..." />
                        </div>
                        <div>
                           <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-4 mb-2">Yangilanishlar (Matn)</label>
                           <textarea value={redBookConfig.updates} onChange={e => setRedBookConfig({...redBookConfig, updates: e.target.value})} className="w-full p-6 bg-slate-50 rounded-[28px] h-48 outline-none font-medium italic shadow-inner" placeholder="So'nggi yangilanishlar..." />
                        </div>
                     </div>

                     <div className="grid md:grid-cols-2 gap-8">
                        <div className="p-8 bg-emerald-50 rounded-[32px] border border-emerald-100">
                           <label className="text-[10px] font-black text-emerald-600 uppercase tracking-widest block mb-4 flex items-center gap-2"><LinkIcon size={14}/> O'simliklar PDF Havolasi</label>
                           <input value={redBookConfig.plantsPdfUrl} onChange={e => setRedBookConfig({...redBookConfig, plantsPdfUrl: e.target.value})} className="w-full p-4 bg-white rounded-xl outline-none font-bold text-sm border-2 border-emerald-200" placeholder="https://..." />
                        </div>
                        <div className="p-8 bg-rose-50 rounded-[32px] border border-rose-100">
                           <label className="text-[10px] font-black text-rose-600 uppercase tracking-widest block mb-4 flex items-center gap-2"><LinkIcon size={14}/> Hayvonlar PDF Havolasi</label>
                           <input value={redBookConfig.animalsPdfUrl} onChange={e => setRedBookConfig({...redBookConfig, animalsPdfUrl: e.target.value})} className="w-full p-4 bg-white rounded-xl outline-none font-bold text-sm border-2 border-rose-200" placeholder="https://..." />
                        </div>
                     </div>
                  </div>

                  <button onClick={handleSaveRedBookConfig} disabled={loading} className="w-full py-7 bg-slate-900 text-white rounded-[32px] font-black text-xl shadow-2xl hover:bg-emerald-600 transition-all flex items-center justify-center gap-4">
                     {loading ? <Loader2 className="animate-spin" /> : <>MA'LUMOTLARNI SAQLASH <Save /></>}
                  </button>
               </div>
            ) : activeTab === 'monitoring' ? (
              <div className="space-y-8 animate-in slide-in-from-bottom-4">
                {/* Sarlavha va Jonli status */}
                <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 pb-6 gap-4">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-emerald-500/10 text-emerald-600 rounded-2xl">
                      <Camera size={32} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h3 className="text-2xl md:text-3xl font-black italic uppercase text-slate-900 tracking-tight">
                          Kamera & Chat Nazorati
                        </h3>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-700">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                          Jonli (Live)
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 font-medium mt-1">
                        Eko-Chatga kirganlar va ro'yxatdan o'tganlarning kamera suratlari, profil ochilgan vaqtlari
                      </p>
                    </div>
                  </div>

                  {monitoringSnaps.length > 0 && (
                    <button
                      onClick={handleClearAllSnaps}
                      disabled={isClearingSnaps}
                      className="px-5 py-3 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 self-start md:self-auto border border-rose-100 shadow-xs"
                    >
                      {isClearingSnaps ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                      Barchasini tozalash
                    </button>
                  )}
                </div>

                {/* Statistik kartochkalar (KPI boxes) */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-slate-50 p-5 rounded-3xl border border-slate-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Jami Suratlar</span>
                      <Camera size={18} className="text-emerald-500" />
                    </div>
                    <div className="text-2xl md:text-3xl font-black text-slate-900">{monitoringSnaps.length}</div>
                    <div className="text-[11px] text-slate-500 font-semibold mt-1">Kamera orqali olingan</div>
                  </div>

                  <div className="bg-emerald-50/70 p-5 rounded-3xl border border-emerald-100/60">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-black uppercase tracking-widest text-emerald-700">Chatga Kirishlar</span>
                      <Users size={18} className="text-emerald-600" />
                    </div>
                    <div className="text-2xl md:text-3xl font-black text-emerald-900">
                      {monitoringSnaps.filter(s => s.action?.toLowerCase().includes('chat')).length}
                    </div>
                    <div className="text-[11px] text-emerald-700/80 font-semibold mt-1">Eko-chat kuzatuvi</div>
                  </div>

                  <div className="bg-blue-50/70 p-5 rounded-3xl border border-blue-100/60">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-black uppercase tracking-widest text-blue-700">Yangi Profillar</span>
                      <ShieldCheck size={18} className="text-blue-600" />
                    </div>
                    <div className="text-2xl md:text-3xl font-black text-blue-900">
                      {monitoringSnaps.filter(s => s.action?.toLowerCase().includes('profil')).length}
                    </div>
                    <div className="text-[11px] text-blue-700/80 font-semibold mt-1">Ro'yxatdan o'tganlar</div>
                  </div>

                  <div className="bg-amber-50/70 p-5 rounded-3xl border border-amber-100/60">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-black uppercase tracking-widest text-amber-700">Noyob Odamlar</span>
                      <Users size={18} className="text-amber-600" />
                    </div>
                    <div className="text-2xl md:text-3xl font-black text-amber-900">
                      {new Set(monitoringSnaps.map(s => s.userName || s.userId)).size}
                    </div>
                    <div className="text-[11px] text-amber-700/80 font-semibold mt-1">Alohida foydalanuvchilar</div>
                  </div>
                </div>

                {/* Qidiruv, Filtrlar va Ko'rinish almashtirish paneli */}
                <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100 flex flex-col md:flex-row gap-3 md:items-center justify-between">
                  <div className="relative flex-grow max-w-md">
                    <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Ism, amal yoki ID bo'yicha qidirish..."
                      value={monitoringSearch}
                      onChange={(e) => setMonitoringSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-white rounded-2xl text-xs font-bold text-slate-800 placeholder:text-slate-400 outline-none border border-slate-200 focus:border-emerald-500 shadow-xs"
                    />
                    {monitoringSearch && (
                      <button onClick={() => setMonitoringSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                        <X size={14} />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="flex bg-slate-200/60 p-1 rounded-2xl text-[10px] font-black uppercase tracking-wider">
                      <button
                        onClick={() => setMonitoringFilter('all')}
                        className={`px-3 py-1.5 rounded-xl transition-all ${monitoringFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
                      >
                        Barchasi ({monitoringSnaps.length})
                      </button>
                      <button
                        onClick={() => setMonitoringFilter('chat')}
                        className={`px-3 py-1.5 rounded-xl transition-all ${monitoringFilter === 'chat' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
                      >
                        Chat ({monitoringSnaps.filter(s => s.action?.toLowerCase().includes('chat')).length})
                      </button>
                      <button
                        onClick={() => setMonitoringFilter('profile')}
                        className={`px-3 py-1.5 rounded-xl transition-all ${monitoringFilter === 'profile' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
                      >
                        Profillar ({monitoringSnaps.filter(s => s.action?.toLowerCase().includes('profil')).length})
                      </button>
                    </div>

                    <div className="flex bg-slate-200/60 p-1 rounded-2xl">
                      <button
                        onClick={() => setMonitoringViewMode('grid')}
                        className={`p-1.5 rounded-xl transition-all ${monitoringViewMode === 'grid' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
                        title="Galereya ko'rinishi"
                      >
                        <Grid size={15} />
                      </button>
                      <button
                        onClick={() => setMonitoringViewMode('table')}
                        className={`p-1.5 rounded-xl transition-all ${monitoringViewMode === 'table' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
                        title="Jadval ko'rinishi"
                      >
                        <List size={15} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Snaps kontenti */}
                {(() => {
                  const filteredSnaps = monitoringSnaps.filter(snap => {
                    const q = monitoringSearch.trim().toLowerCase();
                    const matchesSearch = !q || 
                      snap.userName?.toLowerCase().includes(q) ||
                      snap.action?.toLowerCase().includes(q) ||
                      snap.userId?.toLowerCase().includes(q);
                    
                    if (!matchesSearch) return false;
                    if (monitoringFilter === 'chat') return snap.action?.toLowerCase().includes('chat');
                    if (monitoringFilter === 'profile') return snap.action?.toLowerCase().includes('profil');
                    return true;
                  });

                  if (filteredSnaps.length === 0) {
                    return (
                      <div className="py-20 text-center bg-slate-50 rounded-[40px] border-2 border-dashed border-slate-200">
                        <Camera size={48} className="mx-auto text-slate-300 mb-4" />
                        <h4 className="text-base font-black text-slate-700 uppercase tracking-wider">Suratlar mavjud emas</h4>
                        <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                          Foydalanuvchilar Eko-Chatga kirganda yoki yangi profil ochganda ularning suratlari bu yerda avtomatik paydo bo'ladi.
                        </p>
                      </div>
                    );
                  }

                  if (monitoringViewMode === 'grid') {
                    return (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredSnaps.map((snap) => (
                          <div key={snap.id} className="bg-white rounded-[32px] overflow-hidden border border-slate-100 shadow-md hover:shadow-xl transition-all flex flex-col group">
                            {/* Olingan kamera surati */}
                            <div className="h-52 relative overflow-hidden bg-slate-950 cursor-pointer" onClick={() => setSelectedSnapForModal(snap)}>
                              <img 
                                src={snap.photoUrl} 
                                alt={snap.userName} 
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                                loading="lazy" 
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 opacity-80" />
                              
                              <div className="absolute top-3 left-3 flex items-center gap-1.5">
                                <span className="px-2.5 py-1 bg-black/60 backdrop-blur-md rounded-full text-white text-[10px] font-black uppercase tracking-wider border border-white/10">
                                  #{snap.snapNumber || 1} Kadr
                                </span>
                              </div>

                              <div className="absolute top-3 right-3">
                                <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider text-white shadow-xs ${
                                  snap.action?.toLowerCase().includes('chat') ? 'bg-emerald-600' : 'bg-blue-600'
                                }`}>
                                  {snap.action || 'Monitoring'}
                                </span>
                              </div>

                              <div className="absolute bottom-3 left-3 right-3 text-white">
                                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-200">
                                  <Clock size={12} className="text-emerald-400" />
                                  <span>{formatSnapTime(snap.timestamp)}</span>
                                </div>
                              </div>

                              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30 text-white">
                                <Eye size={26} className="drop-shadow-lg" />
                              </div>
                            </div>

                            {/* Foydalanuvchi ma'lumotlari */}
                            <div className="p-4 flex flex-col flex-grow bg-slate-50/50">
                              <div className="flex items-center gap-3 mb-3">
                                <img 
                                  src={snap.userAvatar || 'https://api.dicebear.com/7.x/adventurer/svg?seed=Felix'} 
                                  alt={snap.userName} 
                                  className="w-10 h-10 rounded-xl bg-white border border-slate-200 object-cover shadow-xs"
                                />
                                <div className="overflow-hidden">
                                  <h4 className="font-black text-slate-900 text-sm truncate uppercase tracking-tight" title={snap.userName}>
                                    {snap.userName}
                                  </h4>
                                  <p className="text-[10px] font-semibold text-slate-400 truncate">
                                    ID: {snap.userId || 'anon'}
                                  </p>
                                </div>
                              </div>

                              {/* Profil ochilgan vaqti */}
                              <div className="bg-white p-2.5 rounded-xl border border-slate-100 mb-3 space-y-1 text-[11px]">
                                <div className="flex items-center justify-between text-slate-500">
                                  <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-slate-400">
                                    <Calendar size={11} className="text-emerald-500" /> Profil ochilgan:
                                  </span>
                                  <span className="font-bold text-slate-700">
                                    {snap.joinedDate || 'Noma\'lum'}
                                  </span>
                                </div>
                              </div>

                              {/* Pastki amallar */}
                              <div className="mt-auto pt-2 flex items-center gap-2 border-t border-slate-100">
                                <button
                                  onClick={() => setSelectedSnapForModal(snap)}
                                  className="flex-grow py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5"
                                >
                                  <Eye size={13} /> Ko'rish
                                </button>
                                <a
                                  href={snap.photoUrl}
                                  download={`snap_${snap.userName}_${snap.id}.jpg`}
                                  className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-all"
                                  title="Yuklab olish"
                                >
                                  <Download size={14} />
                                </a>
                                <button
                                  onClick={() => handleDeleteSnap(snap.id)}
                                  className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition-all"
                                  title="O'chirish"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  }

                  return (
                    <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-xs">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 border-b border-slate-100 text-[10px] font-black uppercase tracking-wider text-slate-400">
                            <tr>
                              <th className="p-3.5 pl-5">Kamera Surati</th>
                              <th className="p-3.5">Foydalanuvchi</th>
                              <th className="p-3.5">Amal</th>
                              <th className="p-3.5">Profil Ochilgan</th>
                              <th className="p-3.5">Surat Olingan Vaqt</th>
                              <th className="p-3.5 pr-5 text-right">Amallar</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-medium">
                            {filteredSnaps.map((snap) => (
                              <tr key={snap.id} className="hover:bg-slate-50/70 transition-colors">
                                <td className="p-3 pl-5">
                                  <div 
                                    className="w-12 h-12 rounded-xl overflow-hidden cursor-pointer relative bg-slate-900 group"
                                    onClick={() => setSelectedSnapForModal(snap)}
                                  >
                                    <img src={snap.photoUrl} alt="" className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                                      <Eye size={14} />
                                    </div>
                                  </div>
                                </td>
                                <td className="p-3">
                                  <div className="flex items-center gap-2.5">
                                    <img 
                                      src={snap.userAvatar || 'https://api.dicebear.com/7.x/adventurer/svg?seed=Felix'} 
                                      alt="" 
                                      className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200"
                                    />
                                    <div>
                                      <div className="font-bold text-slate-900">{snap.userName}</div>
                                      <div className="text-[10px] text-slate-400">ID: {snap.userId || 'anon'}</div>
                                    </div>
                                  </div>
                                </td>
                                <td className="p-3">
                                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                                    snap.action?.toLowerCase().includes('chat') 
                                      ? 'bg-emerald-100 text-emerald-700' 
                                      : 'bg-blue-100 text-blue-700'
                                  }`}>
                                    {snap.action} (#{snap.snapNumber || 1})
                                  </span>
                                </td>
                                <td className="p-3 font-semibold text-slate-700">
                                  {snap.joinedDate || 'Noma\'lum'}
                                </td>
                                <td className="p-3 font-semibold text-slate-500">
                                  {formatSnapTime(snap.timestamp)}
                                </td>
                                <td className="p-3 pr-5 text-right">
                                  <div className="flex items-center justify-end gap-1.5">
                                    <button
                                      onClick={() => setSelectedSnapForModal(snap)}
                                      className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                                      title="Ko'rish"
                                    >
                                      <Eye size={15} />
                                    </button>
                                    <a
                                      href={snap.photoUrl}
                                      download={`snap_${snap.userName}_${snap.id}.jpg`}
                                      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                      title="Yuklab olish"
                                    >
                                      <Download size={15} />
                                    </a>
                                    <button
                                      onClick={() => handleDeleteSnap(snap.id)}
                                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                                      title="O'chirish"
                                    >
                                      <Trash2 size={15} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })()}

                {/* Tanlangan surat uchun Lightbox Modal */}
                {selectedSnapForModal && (
                  <div className="fixed inset-0 z-[150] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200">
                      <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <img 
                            src={selectedSnapForModal.userAvatar || 'https://api.dicebear.com/7.x/adventurer/svg?seed=Felix'} 
                            alt="" 
                            className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200"
                          />
                          <div>
                            <h4 className="font-black text-slate-900 text-sm uppercase">{selectedSnapForModal.userName}</h4>
                            <p className="text-[11px] text-slate-500 font-medium">{selectedSnapForModal.action} • #{selectedSnapForModal.snapNumber || 1}-kadr</p>
                          </div>
                        </div>
                        <button
                          onClick={() => setSelectedSnapForModal(null)}
                          className="p-2 text-slate-400 hover:text-slate-600 rounded-xl"
                        >
                          <X size={20} />
                        </button>
                      </div>

                      <div className="bg-black flex items-center justify-center max-h-[60vh] overflow-hidden">
                        <img 
                          src={selectedSnapForModal.photoUrl} 
                          alt={selectedSnapForModal.userName} 
                          className="w-full h-full max-h-[60vh] object-contain"
                        />
                      </div>

                      <div className="p-4 bg-slate-50 space-y-3">
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div className="bg-white p-3 rounded-2xl border border-slate-100">
                            <span className="text-[10px] font-black uppercase text-slate-400 block mb-0.5">Profil Ochilgan Sana</span>
                            <span className="font-bold text-slate-800">{selectedSnapForModal.joinedDate || 'Noma\'lum'}</span>
                          </div>
                          <div className="bg-white p-3 rounded-2xl border border-slate-100">
                            <span className="text-[10px] font-black uppercase text-slate-400 block mb-0.5">Kamera Surati Vaqti</span>
                            <span className="font-bold text-slate-800">{formatSnapTime(selectedSnapForModal.timestamp)}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <button
                            onClick={() => handleDeleteSnap(selectedSnapForModal.id)}
                            className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5"
                          >
                            <Trash2 size={15} /> O'chirish
                          </button>
                          <a
                            href={selectedSnapForModal.photoUrl}
                            download={`snap_${selectedSnapForModal.userName}_${selectedSnapForModal.id}.jpg`}
                            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md flex items-center gap-1.5"
                          >
                            <Download size={15} /> Yuklab olish
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-16">
                 {/* Item Editor */}
                 <div className="bg-slate-50 p-8 md:p-12 rounded-[48px] shadow-sm border border-slate-100 space-y-8">
                    <div className="flex items-center justify-between">
                       <h3 className="text-2xl font-black italic uppercase tracking-tighter">{editingId ? 'Ma\'lumotni Tahrirlash' : 'Yangi Kontent Qo\'shish'}</h3>
                       {editingId && <button onClick={resetForm} className="text-rose-500 font-black text-[10px] uppercase tracking-widest flex items-center gap-2"><X size={14} /> Bekor qilish</button>}
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-10">
                       <div className="space-y-6">
                          <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase block ml-4 mb-2">Sarlavha</label>
                            <input value={newItem.title} onChange={e => setNewItem({...newItem, title: e.target.value})} className="w-full p-5 bg-white rounded-2xl outline-none font-bold shadow-sm" placeholder="Mavzu nomi..." />
                          </div>

                          {activeTab === 'games' && (
                            <div>
                              <label className="text-[10px] font-black text-emerald-600 uppercase block ml-4 mb-2 flex items-center gap-2"><LinkIcon size={12}/> O'yin Linki (URL)</label>
                              <input value={newItem.url} onChange={e => setNewItem({...newItem, url: e.target.value})} className="w-full p-5 bg-white rounded-2xl outline-none font-bold shadow-sm border-2 border-emerald-100" placeholder="https://..." />
                            </div>
                          )}

                          {activeTab === 'videos' && (
                            <div>
                              <label className="text-[10px] font-black text-blue-600 uppercase block ml-4 mb-2 flex items-center gap-2"><LinkIcon size={12}/> YouTube Video Linki</label>
                              <input value={newItem.videoUrl} onChange={e => setNewItem({...newItem, videoUrl: e.target.value})} className="w-full p-5 bg-white rounded-2xl outline-none font-bold shadow-sm border-2 border-blue-100" placeholder="https://youtube.com/..." />
                            </div>
                          )}

                          <div className="space-y-4">
                             <div onClick={() => fileInputRef.current?.click()} className={`h-56 border-4 border-dashed rounded-[40px] flex flex-col items-center justify-center cursor-pointer transition-all relative overflow-hidden group ${newItem.image ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-white hover:bg-slate-50'}`}>
                                {newItem.image ? <img src={newItem.image} className="w-full h-full object-cover" alt="" /> : <Upload className="mx-auto text-emerald-500" size={40} />}
                                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                             </div>
                          </div>
                       </div>
                       <div>
                          <label className="text-[10px] font-black text-slate-400 uppercase block ml-4 mb-2">Kontent / Tavsif</label>
                          <textarea value={newItem.content || newItem.excerpt || newItem.description} onChange={e => setNewItem({...newItem, content: e.target.value, excerpt: e.target.value, description: e.target.value})} className="w-full p-6 bg-white rounded-[32px] h-[340px] outline-none font-medium italic shadow-sm resize-none" placeholder="Batafsil ma'lumot..." />
                       </div>
                    </div>
                    <button onClick={handleSaveItem} disabled={loading} className="w-full py-7 bg-slate-900 text-white rounded-[32px] font-black text-xl shadow-2xl flex items-center justify-center gap-4 hover:bg-emerald-600 transition-all">{loading ? <Loader2 className="animate-spin" /> : "SAQLASH VA NASHR QILISH"}</button>
                 </div>

                 {/* List */}
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {getActiveList().map((item: any) => (
                      <div key={item.id} className="bg-white rounded-[40px] overflow-hidden border border-slate-100 shadow-md flex flex-col">
                         <div className="h-44 relative overflow-hidden bg-slate-50">
                            <img src={item.image} className="w-full h-full object-cover" alt="" />
                         </div>
                         <div className="p-8 flex flex-col flex-grow">
                            <h4 className="font-black text-slate-900 text-lg mb-4 truncate italic uppercase tracking-tighter">{item.title}</h4>
                            <div className="flex gap-3 mt-auto">
                               <button onClick={() => startEdit(item)} className="flex-grow py-3.5 bg-blue-50 text-blue-600 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-blue-600 hover:text-white transition-all"><Edit3 size={16} /> TAHRIR</button>
                               <button onClick={() => handleDelete(item.id)} className="p-3.5 bg-rose-50 text-rose-600 rounded-2xl hover:bg-rose-600 hover:text-white transition-all"><Trash2 size={18} /></button>
                            </div>
                         </div>
                      </div>
                    ))}
                 </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const AdminTab = ({ active, onClick, icon, label, badge }: any) => (
  <button
    type="button"
    onClick={onClick}
    className={`min-h-[40px] flex items-center gap-2 px-3.5 py-2 rounded-xl font-bold text-xs whitespace-nowrap shrink-0 transition-all ${
      active
        ? 'bg-slate-900 dark:bg-emerald-600 text-white shadow-md'
        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5'
    }`}
  >
    {icon}
    <span>{label}</span>
    {badge !== undefined && badge > 0 && (
      <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${active ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'}`}>
        {badge}
      </span>
    )}
  </button>
);

export default AdminPanel;
