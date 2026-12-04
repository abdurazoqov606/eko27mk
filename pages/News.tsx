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
    <div className="max-w-7xl mx-auto pb-16 animate-fade-in text-white">
      <div className="mb-8 sm:mb-12">
        <h2 className="font-display text-3xl sm:text-5xl font-black text-white mb-2 tracking-tight">
          Ekologik <span className="text-[#C6F432]">Yangiliklar</span>
        </h2>
        <p className="text-sm sm:text-base text-white/60 font-medium">
          Tabiat va ekologiya sohasidagi eng muhim voqealar va tashabbuslar.
        </p>
      </div>

      {articles.length === 0 ? (
        <div className="text-center py-16 bg-[#141416] rounded-3xl border border-dashed border-white/15">
          <Newspaper size={52} className="mx-auto text-white/25 mb-4" />
          <p className="text-white/55 font-bold text-sm">Hozircha yangiliklar yo'q</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {articles.map((art, idx) => (
            <article
              key={art.id}
              className={`group bg-[#141416] rounded-3xl overflow-hidden border border-white/10 hover:border-[#C6F432]/40 transition-colors flex flex-col ${
                idx === 0 ? 'lg:col-span-2 lg:flex-row' : ''
              }`}
            >
              <div className={`${idx === 0 ? 'lg:w-1/2 h-56 sm:h-72 lg:h-auto' : 'h-56'} overflow-hidden relative bg-[#0B0B0C]`}>
                <img
                  src={art.image}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  alt={art.title}
                  loading="lazy"
                />
              </div>

              <div className={`p-5 sm:p-8 flex flex-col justify-between ${idx === 0 ? 'lg:w-1/2' : ''}`}>
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold mb-2.5">
                    <span className="text-[#C6F432]">{art.category}</span>
                    <span aria-hidden="true" className="text-white/25">·</span>
                    <span className="text-white/50 inline-flex items-center gap-1.5 font-mono-num">
                      <Calendar size={13} /> {art.date || 'Bugun'}
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-white mb-3 leading-snug">
                    {art.title}
                  </h3>
                  <p className="text-white/65 text-sm mb-5 line-clamp-3 leading-relaxed">
                    {art.excerpt}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setSelectedArticle(art)}
                    className="min-h-[44px] inline-flex items-center gap-2 text-[#C6F432] font-bold text-xs sm:text-sm hover:gap-3 transition-all"
                  >
                    To'liq o'qish <ArrowRight size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShare(art)}
                    aria-label="Ulashish"
                    className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center bg-white/5 border border-white/10 rounded-xl text-white/70 hover:text-[#C6F432] hover:border-[#C6F432]/50 transition-colors"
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
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setSelectedArticle(null)} />
          <div className="relative bg-[#121214] text-white w-full max-w-3xl max-h-[92svh] overflow-y-auto no-scrollbar rounded-t-3xl sm:rounded-3xl shadow-2xl border border-white/15">
            <button
              type="button"
              onClick={() => setSelectedArticle(null)}
              aria-label="Yopish"
              className="fixed sm:absolute top-4 right-4 z-[160] min-w-[44px] min-h-[44px] inline-flex items-center justify-center bg-black/75 border border-white/20 text-white backdrop-blur-md rounded-full hover:bg-[#C6F432] hover:text-[#0B0B0C] transition-colors"
            >
              <X size={20} />
            </button>

            <div className="h-56 sm:h-80 w-full relative bg-[#0B0B0C]">
              <img src={selectedArticle.image} className="w-full h-full object-cover" alt={selectedArticle.title} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#121214] via-transparent to-transparent" />
            </div>

            <div className="p-5 sm:p-10 relative z-10">
              <div className="flex flex-wrap items-center gap-2.5 mb-3 text-xs font-semibold">
                <span className="text-[#C6F432]">{selectedArticle.category}</span>
                <span aria-hidden="true" className="text-white/25">·</span>
                <span className="text-white/55 flex items-center gap-1.5 font-mono-num">
                  <Calendar size={14} /> {selectedArticle.date}
                </span>
              </div>

              <h2 className="text-2xl sm:text-4xl font-black text-white mb-5 leading-tight">
                {selectedArticle.title}
              </h2>

              <div className="text-white/75 text-sm sm:text-base leading-relaxed whitespace-pre-wrap mb-8">
                {selectedArticle.content || selectedArticle.excerpt}
              </div>

              {selectedArticle.link && (
                <a
                  href={selectedArticle.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mb-10 min-h-[44px] inline-flex items-center gap-2 px-6 py-3 bg-[#C6F432] hover:bg-[#d5f75c] text-[#0B0B0C] rounded-xl font-bold text-xs sm:text-sm transition-colors"
                >
                  Tashqi manba <ExternalLink size={16} />
                </a>
              )}

              {/* COMMENTS SECTION */}
              <div className="pt-8 border-t border-white/10">
                <div className="flex items-center gap-2.5 mb-5">
                  <MessageSquare size={20} className="text-[#C6F432]" />
                  <h3 className="text-lg sm:text-xl font-bold text-white font-mono-num">
                    Fikrlar ({comments.length})
                  </h3>
                </div>

                <form onSubmit={handlePostComment} className="mb-6 flex items-center gap-2.5">
                  <img
                    src={user?.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=Guest&backgroundColor=b6e3f4`}
                    className="w-10 h-10 rounded-xl object-cover shrink-0 bg-[#0B0B0C] border border-white/15"
                    alt="Avatar"
                  />
                  <div className="flex-grow relative">
                    <input
                      type="text"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Fikringizni yozing..."
                      className="w-full min-h-[46px] pl-4 pr-12 py-2.5 bg-[#0B0B0C] border border-white/15 rounded-xl text-sm text-white placeholder:text-white/35 outline-none focus:border-[#C6F432]"
                    />
                    <button
                      type="submit"
                      disabled={!commentText.trim() || isSending}
                      aria-label="Yuborish"
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[38px] min-h-[38px] inline-flex items-center justify-center bg-[#C6F432] text-[#0B0B0C] rounded-lg disabled:opacity-45"
                    >
                      {isSending ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />}
                    </button>
                  </div>
                </form>

                {commentError && (
                  <p className="text-xs text-rose-400 font-semibold mb-4">{commentError}</p>
                )}

                <div className="space-y-4">
                  {comments.length === 0 ? (
                    <p className="text-center py-6 text-white/45 text-xs font-semibold">
                      Birinchi bo'lib fikr qoldiring
                    </p>
                  ) : (
                    comments.map((comment) => (
                      <div key={comment.id} className="flex gap-3">
                        <img
                          src={comment.userAvatar}
                          className="w-9 h-9 rounded-xl object-cover shrink-0 border border-white/10"
                          alt={comment.userName}
                        />
                        <div className="bg-[#0B0B0C] p-3.5 rounded-2xl flex-grow border border-white/10">
                          <div className="flex justify-between items-center mb-1 gap-2">
                            <span className="font-bold text-[#C6F432] text-xs">
                              {comment.userName}
                            </span>
                            <span className="text-[10px] text-white/45 font-mono-num">
                              {comment.timestamp?.toDate
                                ? comment.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                                : 'Hozir'}
                            </span>
                          </div>
                          <p className="text-white/80 text-sm leading-relaxed">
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

