import React, { useState, useEffect, useRef } from 'react';
import { db } from '../firebase';
import { collection, onSnapshot, query, orderBy, updateDoc, doc, serverTimestamp, increment, addDoc } from 'firebase/firestore';
import { ContestSubmission, ContestConfig, User } from '../types';
import { Trophy, Award, Camera, X, Heart, Search, Send, Loader2, Medal, CheckCircle2, AlertCircle } from 'lucide-react';
import { compressImage } from '../utils/imageCompressor';

interface NewsForumProps {
  user: User | null;
  onLogin: () => void;
  onLike?: () => void;
}

const NewsForum: React.FC<NewsForumProps> = ({ user, onLogin, onLike }) => {
  const [submissions, setSubmissions] = useState<ContestSubmission[]>([]);
  const [config, setConfig] = useState<ContestConfig>({
    title: '27',
    description: 'Hududni tozalang, "27" yozuvi bilan rasmga tushing va g‘olib bo‘ling!',
    prizes: [
      { rank: "1-o'rin", amount: "2 000 000", bonus: "Oltin mukofot" },
      { rank: "2-o'rin", amount: "700 000", bonus: "Kumush mukofot" },
      { rank: "3-o'rin", amount: "500 000", bonus: "Bronza mukofot" }
    ]
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [formData, setFormData] = useState({ fullName: user?.name || '', phone: '' });
  const [likedPosts, setLikedPosts] = useState<string[]>([]);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const savedLikes = JSON.parse(localStorage.getItem('eko27_voted_ids') || '[]');
    setLikedPosts(savedLikes);
    const qSub = query(collection(db, "contest_submissions"), orderBy("likes", "desc"));
    const unsubSub = onSnapshot(qSub, (snapshot) => {
      setSubmissions(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as ContestSubmission)));
    });
    const unsubConfig = onSnapshot(doc(db, "settings", "contest_config"), (d) => {
      if (d.exists()) setConfig(d.data() as ContestConfig);
    });
    return () => { unsubSub(); unsubConfig(); };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const handleLike = async (id: string) => {
    if (!user) { onLogin(); return; }
    if (likedPosts.includes(id)) {
      setToast({ type: 'error', text: "Siz ushbu ishtirokchiga ovoz bergansiz." });
      return;
    }

    if (onLike) onLike();

    try {
      const docRef = doc(db, "contest_submissions", id);
      await updateDoc(docRef, { likes: increment(1) });
      const updatedLikes = [...likedPosts, id];
      setLikedPosts(updatedLikes);
      localStorage.setItem('eko27_voted_ids', JSON.stringify(updatedLikes));
    } catch {
      setToast({ type: 'error', text: "Ovoz berishda xatolik yuz berdi." });
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setModalError(null);
    setCompressing(true);
    try {
      const compressed = await compressImage(file, 1080, 1080, 0.72, 500 * 1024);
      setPreviewImage(compressed);
    } catch (err: any) {
      setModalError("Rasm yuklashda xatolik: " + (err?.message || "Qayta urinib ko'ring"));
    } finally {
      setCompressing(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { onLogin(); return; }
    if (!previewImage || isSubmitting) return;
    setIsSubmitting(true);
    setModalError(null);
    try {
      await addDoc(collection(db, "contest_submissions"), {
        fullName: formData.fullName.trim(),
        phone: formData.phone.trim(),
        imageUrl: previewImage,
        likes: 0,
        timestamp: serverTimestamp()
      });
      setShowJoinModal(false);
      setFormData({ fullName: user?.name || '', phone: '' });
      setPreviewImage(null);
      setToast({ type: 'success', text: "Arizangiz muvaffaqiyatli qabul qilindi!" });
    } catch {
      setModalError("Yuborishda xatolik yuz berdi. Qayta urinib ko'ring.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredSubmissions = submissions.filter(s =>
    s.fullName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto animate-fade-in pb-16">
      {toast && (
        <div
          className={`mb-5 p-3.5 rounded-2xl border flex items-center gap-2.5 text-sm font-semibold ${
            toast.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
          }`}
        >
          {toast.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{toast.text}</span>
        </div>
      )}

      <div className="mb-8">
        <h2 className="font-display text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight mb-2">
          Toza Hudud <span className="text-emerald-600">"{config.title}"</span>
        </h2>
        <p className="text-slate-500 dark:text-slate-400 font-medium text-sm sm:text-base max-w-2xl">
          {config.description}
        </p>
      </div>

      {/* Prizes */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {(config.prizes || []).map((p, i) => (
          <div
            key={i}
            className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-100 dark:border-white/10 shadow-md flex items-center gap-4"
          >
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0 ${
                i === 0 ? 'bg-amber-500' : i === 1 ? 'bg-slate-400' : 'bg-orange-600'
              }`}
            >
              {i === 0 ? <Trophy size={24} /> : i === 1 ? <Medal size={24} /> : <Award size={24} />}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-400">{p.rank}</div>
              <div className="text-xl font-black text-slate-900 dark:text-white font-mono-num">
                {p.amount} <span className="text-xs font-semibold">so'm</span>
              </div>
              <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{p.bonus}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Ishtirokchini qidirish..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full min-h-[48px] pl-11 pr-4 py-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-white/10 text-sm font-medium text-slate-900 dark:text-white outline-none focus:border-emerald-500"
          />
        </div>
        <button
          type="button"
          onClick={() => (user ? setShowJoinModal(true) : onLogin())}
          className="min-h-[48px] px-7 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold text-sm sm:text-base shadow-lg flex items-center justify-center gap-2.5 transition-colors shrink-0"
        >
          <Camera size={18} />
          Ishtirok etish
        </button>
      </div>

      {/* Submissions Grid */}
      {filteredSubmissions.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-white/10">
          <Trophy size={48} className="mx-auto text-slate-300 dark:text-slate-700 mb-3" />
          <p className="text-slate-500 dark:text-slate-400 font-semibold text-sm">
            Hozircha ishtirokchilar topilmadi
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {filteredSubmissions.map((sub, idx) => {
            const hasVoted = likedPosts.includes(sub.id);
            return (
              <div
                key={sub.id}
                className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-lg border border-slate-100 dark:border-white/10 flex flex-col"
              >
                <div className="h-64 sm:h-72 relative overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img src={sub.imageUrl} className="w-full h-full object-cover" alt={sub.fullName} loading="lazy" />
                  <div className="absolute top-3 left-3 px-3 py-1 bg-slate-950/70 backdrop-blur-md rounded-lg text-white text-xs font-bold font-mono-num">
                    #{idx + 1} o'rin
                  </div>
                </div>
                <div className="p-5 flex flex-col flex-grow">
                  <h4 className="text-lg font-black text-slate-900 dark:text-white mb-3 truncate">
                    {sub.fullName}
                  </h4>
                  <div className="mt-auto flex items-center justify-between pt-3 border-t border-slate-100 dark:border-white/10">
                    <div>
                      <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono-num leading-none block">
                        {sub.likes}
                      </span>
                      <span className="text-[11px] font-bold text-slate-400">ovoz</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleLike(sub.id)}
                      aria-label="Ovoz berish"
                      className={`min-w-[52px] min-h-[48px] px-4 rounded-2xl flex items-center justify-center gap-2 font-bold text-xs transition-all ${
                        hasVoted
                          ? 'bg-rose-500 text-white shadow-md'
                          : 'bg-rose-50 dark:bg-rose-500/15 text-rose-500 hover:bg-rose-500 hover:text-white'
                      }`}
                    >
                      <Heart size={20} fill={hasVoted ? "currentColor" : "none"} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Join Modal */}
      {showJoinModal && (
        <div className="fixed inset-0 z-[150] flex items-end sm:items-center justify-center sm:p-4">
          <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-md" onClick={() => setShowJoinModal(false)} />
          <div className="relative bg-white dark:bg-[#0b1218] w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-white/10 overflow-y-auto max-h-[92svh] no-scrollbar">
            <div className="sticky top-0 z-10 bg-white/95 dark:bg-[#0b1218]/95 backdrop-blur-md px-5 sm:px-7 py-4 border-b border-slate-100 dark:border-white/10 flex justify-between items-center">
              <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                Tanlovga ariza
              </h3>
              <button
                type="button"
                onClick={() => setShowJoinModal(false)}
                aria-label="Yopish"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-slate-300"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 sm:p-7 space-y-5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={compressing}
                className={`w-full border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer h-48 relative overflow-hidden ${
                  previewImage
                    ? 'border-emerald-500 bg-emerald-50/20'
                    : 'border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5'
                }`}
              >
                {compressing ? (
                  <Loader2 size={30} className="animate-spin text-emerald-500" />
                ) : previewImage ? (
                  <img src={previewImage} className="w-full h-full object-cover" alt="Preview" />
                ) : (
                  <div className="text-center p-4">
                    <Camera className="mx-auto text-emerald-500 mb-2" size={34} />
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      Galereyadan rasm yuklash
                    </p>
                  </div>
                )}
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
              </button>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">
                  Ism-familiyangiz
                </label>
                <input
                  required
                  type="text"
                  placeholder="F.I.SH"
                  value={formData.fullName}
                  onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full min-h-[46px] px-4 py-2.5 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-medium text-slate-900 dark:text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">
                  Telefon raqamingiz
                </label>
                <input
                  required
                  type="tel"
                  placeholder="+998 90 123 45 67"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full min-h-[46px] px-4 py-2.5 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-medium text-slate-900 dark:text-white outline-none focus:border-emerald-500"
                />
              </div>

              {modalError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-semibold">
                  {modalError}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting || compressing || !previewImage}
                className="w-full min-h-[50px] py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold text-base shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <>Arizani yuborish <Send size={18} /></>}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default NewsForum;

