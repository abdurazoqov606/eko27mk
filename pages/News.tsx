import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, onSnapshot, query, where, serverTimestamp } from 'firebase/firestore';
import { Newspaper, Calendar, ArrowRight, Share2, X, MessageSquare, ExternalLink, Send, Loader2 } from 'lucide-react';
import { EcoArticle, NewsComment, User } from '../types';

interface NewsProps {
  articles: EcoArticle[];
  user?: User | null;
}

const News: React.FC<NewsProps> = ({ articles, user }) => {
  const [selectedArticle, setSelectedArticle] = useState<EcoArticle | null>(null);
  const [comments, setComments] = useState<NewsComment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedArticle) {
      setComments([]);
      return;
    }

    const q = query(
      collection(db, "news_comments"),
      where("newsId", "==", selectedArticle.id)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedComments = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as NewsComment));

      fetchedComments.sort((a, b) => {
        const timeA = a.timestamp?.toMillis ? a.timestamp.toMillis() : Date.now();
        const timeB = b.timestamp?.toMillis ? b.timestamp.toMillis() : Date.now();
        return timeA - timeB;
      });

      setComments(fetchedComments);
    }, (error) => {
      console.error("Firestore error:", error?.message || String(error));
    });

    return () => unsubscribe();
  }, [selectedArticle]);

  const handleShare = (article: EcoArticle) => {
    const text = encodeURIComponent(`EKO 27 yangiligi: ${article.title}`);
    window.open(`https://t.me/share/url?url=${encodeURIComponent(window.location.href)}&text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !selectedArticle || isSending) return;

    setIsSending(true);
    setCommentError(null);
    try {
      const userName = user ? user.name : "Mehmon";
      const userAvatar = user ? user.avatar : `https://api.dicebear.com/7.x/adventurer/svg?seed=Guest&backgroundColor=b6e3f4`;

      await addDoc(collection(db, "news_comments"), {
        newsId: selectedArticle.id,
        userName,
        userAvatar,
        text: commentText.trim(),
        timestamp: serverTimestamp()
      });
      setCommentText('');
    } catch (err: any) {
      console.error("Comment error:", err?.message || String(err));
      setCommentError("Fikr yuborishda xatolik yuz berdi.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto pb-16 animate-fade-in">
      <div className="mb-8 sm:mb-12">
        <h2 className="font-display text-3xl sm:text-5xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">
          Ekologik Yangiliklar
        </h2>
        <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 font-medium">
          Tabiat va ekologiya sohasidagi eng muhim voqealar va tashabbuslar.
        </p>
      </div>

      {articles.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-white/10">
          <Newspaper size={52} className="mx-auto text-slate-300 dark:text-slate-700 mb-4" />
          <p className="text-slate-500 dark:text-slate-400 font-bold text-sm">Hozircha yangiliklar yo'q</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {articles.map((art, idx) => (
            <article
              key={art.id}
              className={`group bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-lg border border-slate-100 dark:border-white/10 flex flex-col ${
                idx === 0 ? 'lg:col-span-2 lg:flex-row' : ''
              }`}
            >
              <div className={`${idx === 0 ? 'lg:w-1/2 h-56 sm:h-72 lg:h-auto' : 'h-56'} overflow-hidden relative bg-slate-100 dark:bg-slate-800`}>
                <img
                  src={art.image}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  alt={art.title}
                  loading="lazy"
                />
                <div className="absolute top-3 left-3 px-3 py-1 bg-emerald-600 text-white text-xs font-bold rounded-lg">
                  {art.category}
                </div>
              </div>

              <div className={`p-5 sm:p-8 flex flex-col justify-between ${idx === 0 ? 'lg:w-1/2' : ''}`}>
                <div>
                  <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold mb-2.5">
                    <Calendar size={14} /> {art.date || 'Bugun'}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mb-3 leading-snug">
                    {art.title}
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400 text-sm mb-5 line-clamp-3 leading-relaxed">
                    {art.excerpt}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => setSelectedArticle(art)}
                    className="min-h-[44px] inline-flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-xs sm:text-sm hover:gap-3 transition-all"
                  >
                    To'liq o'qish <ArrowRight size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShare(art)}
                    aria-label="Ulashish"
                    className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center bg-slate-100 dark:bg-white/5 rounded-xl text-slate-500 dark:text-slate-300 hover:text-emerald-500 transition-colors"
                  >
                    <Share2 size={18} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Batafsil Modal + Comments */}
      {selectedArticle && (
        <div className="fixed inset-0 z-[150] flex items-end sm:items-center justify-center sm:p-6">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={() => setSelectedArticle(null)} />
          <div className="relative bg-white dark:bg-[#0b1218] w-full max-w-3xl max-h-[92svh] overflow-y-auto no-scrollbar rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-white/10">
            <button
              type="button"
              onClick={() => setSelectedArticle(null)}
              aria-label="Yopish"
              className="fixed sm:absolute top-4 right-4 z-[160] min-w-[44px] min-h-[44px] inline-flex items-center justify-center bg-slate-950/70 text-white backdrop-blur-md rounded-full hover:bg-rose-500 transition-colors"
            >
              <X size={20} />
            </button>

            <div className="h-56 sm:h-80 w-full relative bg-slate-900">
              <img src={selectedArticle.image} className="w-full h-full object-cover" alt={selectedArticle.title} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            </div>

            <div className="p-5 sm:p-10 relative z-10">
              <div className="flex flex-wrap items-center gap-3 mb-4 text-xs font-semibold">
                <span className="px-3 py-1 bg-emerald-600 text-white rounded-lg">{selectedArticle.category}</span>
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Calendar size={14} /> {selectedArticle.date}
                </span>
              </div>

              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white mb-5 leading-tight">
                {selectedArticle.title}
              </h2>

              <div className="text-slate-700 dark:text-slate-300 text-sm sm:text-base leading-relaxed whitespace-pre-wrap mb-8">
                {selectedArticle.content || selectedArticle.excerpt}
              </div>

              {selectedArticle.link && (
                <a
                  href={selectedArticle.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mb-10 min-h-[44px] inline-flex items-center gap-2 px-6 py-3 bg-slate-900 dark:bg-emerald-600 text-white rounded-xl font-bold text-xs sm:text-sm hover:opacity-90 transition-opacity"
                >
                  Tashqi manba <ExternalLink size={16} />
                </a>
              )}

              {/* COMMENTS SECTION */}
              <div className="pt-8 border-t border-slate-100 dark:border-white/10">
                <div className="flex items-center gap-2.5 mb-5">
                  <MessageSquare size={20} className="text-emerald-500" />
                  <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                    Fikrlar ({comments.length})
                  </h3>
                </div>

                <form onSubmit={handlePostComment} className="mb-6 flex items-center gap-2.5">
                  <img
                    src={user?.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=Guest&backgroundColor=b6e3f4`}
                    className="w-10 h-10 rounded-xl object-cover shrink-0 bg-slate-100"
                    alt="Avatar"
                  />
                  <div className="flex-grow relative">
                    <input
                      type="text"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Fikringizni yozing..."
                      className="w-full min-h-[46px] pl-4 pr-12 py-2.5 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white outline-none focus:border-emerald-500"
                    />
                    <button
                      type="submit"
                      disabled={!commentText.trim() || isSending}
                      aria-label="Yuborish"
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[38px] min-h-[38px] inline-flex items-center justify-center bg-emerald-600 text-white rounded-lg disabled:opacity-50"
                    >
                      {isSending ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />}
                    </button>
                  </div>
                </form>

                {commentError && (
                  <p className="text-xs text-rose-500 font-semibold mb-4">{commentError}</p>
                )}

                <div className="space-y-4">
                  {comments.length === 0 ? (
                    <p className="text-center py-6 text-slate-400 text-xs font-semibold">
                      Birinchi bo'lib fikr qoldiring
                    </p>
                  ) : (
                    comments.map((comment) => (
                      <div key={comment.id} className="flex gap-3">
                        <img
                          src={comment.userAvatar}
                          className="w-9 h-9 rounded-xl object-cover shrink-0"
                          alt={comment.userName}
                        />
                        <div className="bg-slate-50 dark:bg-white/5 p-3.5 rounded-2xl flex-grow border border-slate-100 dark:border-white/5">
                          <div className="flex justify-between items-center mb-1 gap-2">
                            <span className="font-bold text-emerald-600 dark:text-emerald-400 text-xs">
                              {comment.userName}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono-num">
                              {comment.timestamp?.toDate
                                ? comment.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                                : 'Hozir'}
                            </span>
                          </div>
                          <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
                            {comment.text}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default News;

