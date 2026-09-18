import React, { useState, useRef, useEffect, useMemo } from 'react';
import { db } from '../firebase';
import { collection, addDoc, onSnapshot, query, orderBy, limit, serverTimestamp, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { ChatMessage, User } from '../types';
import { compressImage } from '../utils/imageCompressor';
import { 
  Send, 
  Camera, 
  X, 
  Loader2, 
  ShieldCheck, 
  Sparkles, 
  CheckCheck, 
  Search, 
  ChevronDown, 
  Smile, 
  Info,
  Maximize2,
  Download,
  Leaf,
  Globe2,
  Users,
  Edit3,
  Trash2
} from 'lucide-react';

interface CommunityChatProps {
  user: User;
  isAdmin?: boolean;
}

// Ommabop eko-emojilar va tezkor reaksiyalar
const ECO_EMOJIS = ['🌱', '🌿', '🌳', '♻️', '🌍', '💚', '💧', '☀️', '🌸', '👏', '🔥', '✨'];

// Tezkor ekologik iboralar (bir bosishda yozish uchun qulaylik)
const QUICK_PROMPTS = [
  "Assalomu alaykum! 👋",
  "Ko'chat ekish aksiyasi 🌳",
  "Chiqindilarni saralaymiz ♻️",
  "Bugun qanday eko-vazifalar bor? 📋",
  "Tabiatni birga asraylik! 💚"
];

const CommunityChat: React.FC<CommunityChatProps> = ({ user, isAdmin }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [selectedImagePreview, setSelectedImagePreview] = useState<string | null>(null);
  const [compressingImage, setCompressingImage] = useState(false);
  const [activeLightboxImg, setActiveLightboxImg] = useState<string | null>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  // ARES Admin tahrirlash holati
  const [editingMessage, setEditingMessage] = useState<ChatMessage | null>(null);
  const [editText, setEditText] = useState('');
  const [editLoading, setEditLoading] = useState(false);

  const canAdminEdit = Boolean(isAdmin || user?.name?.trim().toUpperCase() === 'ARES');

  const handleStartEdit = (msg: ChatMessage) => {
    setEditingMessage(msg);
    setEditText(msg.text || '');
  };

  const handleSaveEdit = async () => {
    if (!editingMessage || !editText.trim() || editLoading) return;
    setEditLoading(true);
    try {
      await updateDoc(doc(db, "global_chat", editingMessage.id), {
        text: editText.trim(),
        isEdited: true,
        editedAt: serverTimestamp(),
        editedBy: user.name || 'ARES'
      });
      setEditingMessage(null);
      setEditText('');
    } catch (e: any) {
      console.error("Xabarni tahrirlashda xato:", e?.message || String(e));
      alert("Xabarni tahrirlashda xatolik yuz berdi!");
    } finally {
      setEditLoading(false);
    }
  };

  const handleDeleteMessage = async (msgId: string) => {
    if (!window.confirm("Admin: Ushbu xabarni o'chirishni tasdiqlaysizmi?")) return;
    try {
      await deleteDoc(doc(db, "global_chat", msgId));
      if (editingMessage?.id === msgId) {
        setEditingMessage(null);
      }
    } catch (e: any) {
      console.error("O'chirishda xato:", e?.message || String(e));
      alert("Xabarni o'chirishda xatolik yuz berdi!");
    }
  };
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Firestore'dan xabarlarni jonli tinglash
  useEffect(() => {
    const q = query(collection(db, "global_chat"), orderBy("timestamp", "asc"), limit(200));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatMessage)));
    }, (err) => {
      console.error("Chat yuklashda xatolik:", err);
    });
    return () => unsubscribe();
  }, []);

  // Xabarlar kelganda pastga silliq siljitish
  useEffect(() => {
    if (!showScrollBottom) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, showScrollBottom]);

  // Skroll holatini aniqlash (pastga tushish tugmasi uchun)
  const handleScroll = () => {
    if (!chatContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
    const isUp = scrollHeight - scrollTop - clientHeight > 180;
    setShowScrollBottom(isUp);
  };

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    setShowScrollBottom(false);
  };

  // Matnli xabar yuborish
  const handleSendText = async () => {
    if ((!inputText.trim() && !selectedImagePreview) || loading || compressingImage) return;
    setLoading(true);

    try {
      if (selectedImagePreview) {
        // Yuborishdan oldin rasm hajmi Firestore 1MB limitidan ancha past ekanligini kafolatlash
        let finalMediaUrl = selectedImagePreview;
        if (finalMediaUrl.length > 700000) {
          finalMediaUrl = await compressImage(finalMediaUrl, 1000, 1000, 0.65, 500 * 1024);
        }

        await addDoc(collection(db, "global_chat"), {
          senderId: user.id,
          senderName: user.name,
          senderAvatar: user.avatar,
          type: 'image',
          mediaUrl: finalMediaUrl,
          text: inputText.trim() || 'Rasm yuklandi 📸',
          timestamp: serverTimestamp(),
        });
        setSelectedImagePreview(null);
      } else {
        // Oddiy matn yuborish
        await addDoc(collection(db, "global_chat"), {
          senderId: user.id,
          senderName: user.name,
          senderAvatar: user.avatar,
          type: 'text',
          text: inputText.trim(),
          timestamp: serverTimestamp(),
        });
      }
      setInputText('');
      setShowEmojiPicker(false);
      setTimeout(scrollToBottom, 100);
    } catch (e: any) {
      const msg = e instanceof Error ? e.message : String(e);
      console.error("Xabar yuborishda xato:", msg);
      alert("Xabar yuborishda xatolik yuz berdi: " + msg);
    } finally {
      setLoading(false);
    }
  };

  // Rasm tanlanganda avtomatik siqish (compress) va preview uchun tayyorlash
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCompressingImage(true);
    try {
      const compressed = await compressImage(file, 1080, 1080, 0.72, 500 * 1024);
      setSelectedImagePreview(compressed);
    } catch (err: any) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("Rasm siqishda xato:", msg);
      alert("Rasmni yuklashda xatolik yuz berdi: " + msg);
    } finally {
      setCompressingImage(false);
      // Input qiymatini tozalash
      e.target.value = '';
    }
  };

  // Emojini kiritish
  const addEmoji = (emoji: string) => {
    setInputText(prev => prev + emoji);
    inputRef.current?.focus();
  };

  // Sana formatlash yordamchisi
  const formatTime = (ts: any) => {
    if (!ts) return '...';
    const date = ts.toDate ? ts.toDate() : new Date(ts);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDateLabel = (ts: any) => {
    if (!ts) return null;
    const date = ts.toDate ? ts.toDate() : new Date(ts);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Bugun";
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Kecha";
    }
    return date.toLocaleDateString('uz-UZ', { day: 'numeric', month: 'long' });
  };

  // Xabarlarni qidiruv bo'yicha saralash
  const filteredMessages = useMemo(() => {
    if (!searchQuery.trim()) return messages;
    const queryLower = searchQuery.toLowerCase();
    return messages.filter(m => 
      (m.text && m.text.toLowerCase().includes(queryLower)) ||
      (m.senderName && m.senderName.toLowerCase().includes(queryLower))
    );
  }, [messages, searchQuery]);

  return (
    <div className="relative flex flex-col h-[85vh] md:h-[calc(100vh-130px)] max-w-5xl mx-auto bg-slate-50/80 dark:bg-slate-950/80 backdrop-blur-xl rounded-3xl md:rounded-[40px] overflow-hidden shadow-2xl border border-slate-200/80 dark:border-slate-800/80 transition-all">
      
      {/* 1. YUQORI ZAMONAVIY HEADER */}
      <header className="relative z-30 px-4 md:px-7 py-3.5 md:py-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-b border-slate-200/70 dark:border-slate-800/70 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3 md:gap-4">
          <div className="relative">
            <div className="w-11 h-11 md:w-12 md:h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 via-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-lg shadow-emerald-500/25">
              <Leaf className="w-6 h-6 animate-pulse" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base md:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                Eko-Hamjamiyat Chati
              </h2>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                <Globe2 size={11} /> Jonli
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
              <span>Tayloq 27-maktab o'quvchilari va faollari</span>
              <span className="inline-block w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">{messages.length} ta xabar</span>
            </p>
          </div>
        </div>

        {/* Header boshqaruv tugmalari */}
        <div className="flex items-center gap-1.5 md:gap-2">
          {/* Qidiruv tugmasi */}
          <button
            onClick={() => {
              setIsSearchOpen(!isSearchOpen);
              if (isSearchOpen) setSearchQuery('');
            }}
            className={`p-2.5 rounded-xl transition-all ${
              isSearchOpen 
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30' 
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title="Chat ichidan qidirish"
          >
            <Search size={18} />
          </button>

          {/* Ma'lumot tugmasi */}
          <button
            onClick={() => setShowInfoModal(true)}
            className="p-2.5 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
            title="Chat qoidalari va yordam"
          >
            <Info size={18} />
          </button>
        </div>
      </header>

      {/* Qidiruv paneli (ochilganda) */}
      {isSearchOpen && (
        <div className="px-4 py-2.5 bg-slate-100/90 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3 animate-in fade-in duration-200">
          <Search size={16} className="text-slate-400 ml-1" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Xabarlar yoki foydalanuvchi bo'yicha qidirish..."
            className="flex-grow bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 outline-none font-medium"
            autoFocus
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X size={16} />
            </button>
          )}
        </div>
      )}

      {/* 2. XABARLAR MAYDONI */}
      <div 
        ref={chatContainerRef}
        onScroll={handleScroll}
        className="flex-grow overflow-y-auto px-3 md:px-6 py-4 md:py-6 space-y-3 md:space-y-4 no-scrollbar scroll-smooth"
      >
        {filteredMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6">
            <div className="w-16 h-16 rounded-2xl bg-emerald-100/80 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3 shadow-inner">
              <Sparkles size={28} />
            </div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 mb-1">
              {searchQuery ? "Hech qanday xabar topilmadi" : "Hozircha xabarlar yo'q"}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs">
              {searchQuery 
                ? "Boshqa so'z bilan qidirib ko'ring yoki qidiruvni tozalang." 
                : "Birinchi bo'lib salom yo'llang va eko-tashabbuslarni muhokama qiling!"}
            </p>
          </div>
        ) : (
          filteredMessages.map((msg, idx) => {
            const isMe = msg.senderId === user.id;
            const isAres = msg.senderName === 'ARES';
            const prevMsg = filteredMessages[idx - 1];
            const isSameSender = prevMsg?.senderId === msg.senderId;

            // Sana ajratuvchi sarlavha
            const currentDateLabel = formatDateLabel(msg.timestamp);
            const prevDateLabel = prevMsg ? formatDateLabel(prevMsg.timestamp) : null;
            const showDateHeader = currentDateLabel && currentDateLabel !== prevDateLabel;

            return (
              <React.Fragment key={msg.id || idx}>
                {showDateHeader && (
                  <div className="flex items-center justify-center my-3">
                    <span className="px-3.5 py-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-200/70 dark:bg-slate-800/80 rounded-full shadow-sm">
                      {currentDateLabel}
                    </span>
                  </div>
                )}

                <div className={`flex ${isMe ? 'justify-end' : 'justify-start'} group items-end gap-2`}>
                  
                  {/* Boshqalarning avatari */}
                  {!isMe && (
                    <div className="w-8 md:w-9 flex-shrink-0">
                      {!isSameSender ? (
                        <img 
                          src={msg.senderAvatar || 'https://api.dicebear.com/7.x/adventurer/svg?seed=Felix'} 
                          alt={msg.senderName}
                          className={`w-8 h-8 md:w-9 md:h-9 rounded-xl object-cover shadow-sm ${
                            isAres 
                              ? 'ring-2 ring-emerald-500 bg-emerald-50 dark:bg-emerald-950' 
                              : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
                          }`}
                        />
                      ) : (
                        <div className="w-8 md:w-9" />
                      )}
                    </div>
                  )}

                  {/* Xabar tanasi */}
                  <div className={`flex flex-col max-w-[85%] sm:max-w-[75%] md:max-w-[65%] ${isMe ? 'items-end' : 'items-start'}`}>
                    
                    {/* Yuboruvchi ismi (faqat birinchi xabarda) */}
                    {!isMe && !isSameSender && (
                      <div className="flex items-center gap-1.5 mb-1 px-1">
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          {msg.senderName}
                        </span>
                        {isAres && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full text-[9px] font-extrabold bg-emerald-600 text-white shadow-xs">
                            <ShieldCheck size={10} /> ADMIN
                          </span>
                        )}
                      </div>
                    )}

                    {/* Asosiy pufakcha (Bubble) va Admin boshqaruvi */}
                    <div className="relative group/msg flex items-center gap-1.5">
                      {canAdminEdit && isMe && (
                        <div className="opacity-70 sm:opacity-0 group-hover/msg:opacity-100 flex items-center gap-1 transition-opacity">
                          <button
                            onClick={() => handleStartEdit(msg)}
                            className="p-1.5 rounded-lg bg-slate-200/80 dark:bg-slate-800/80 hover:bg-amber-100 dark:hover:bg-amber-950 text-slate-500 hover:text-amber-600 transition-all shadow-xs"
                            title="Admin: Xabarni tahrirlash"
                          >
                            <Edit3 size={13} />
                          </button>
                          <button
                            onClick={() => handleDeleteMessage(msg.id)}
                            className="p-1.5 rounded-lg bg-slate-200/80 dark:bg-slate-800/80 hover:bg-rose-100 dark:hover:bg-rose-950 text-slate-500 hover:text-rose-600 transition-all shadow-xs"
                            title="Admin: Xabarni o'chirish"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      )}

                      <div className={`relative px-3.5 py-2.5 md:px-4 md:py-3 rounded-2xl shadow-sm transition-all overflow-hidden ${
                        isMe 
                          ? 'bg-gradient-to-br from-emerald-600 to-teal-600 text-white rounded-br-xs shadow-emerald-500/10' 
                          : isAres
                            ? 'bg-gradient-to-br from-slate-900 to-slate-800 text-white border border-emerald-500/30 rounded-bl-xs shadow-md'
                            : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-slate-800 rounded-bl-xs'
                      }`}>

                        {/* Agar rasm bo'lsa */}
                        {msg.type === 'image' && msg.mediaUrl && (
                          <div className="mb-2 relative rounded-xl overflow-hidden group/img cursor-pointer bg-slate-950/10"
                               onClick={() => setActiveLightboxImg(msg.mediaUrl || null)}>
                            <img 
                              src={msg.mediaUrl} 
                              alt="Yuborilgan rasm" 
                              className="w-full max-h-72 object-cover rounded-xl transition-transform duration-300 group-hover/img:scale-[1.02]"
                              loading="lazy"
                            />
                            <div className="absolute inset-0 bg-black/30 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center text-white">
                              <Maximize2 size={20} className="drop-shadow-md" />
                            </div>
                          </div>
                        )}

                        {/* Matn */}
                        {msg.text && (
                          <p className="text-sm md:text-[15px] leading-relaxed break-words whitespace-pre-wrap font-normal">
                            {msg.text}
                          </p>
                        )}

                        {/* Vaqt va holat */}
                        <div className={`flex items-center justify-end gap-1.5 mt-1 text-[10px] select-none ${
                          isMe ? 'text-emerald-100/80' : isAres ? 'text-slate-400' : 'text-slate-400 dark:text-slate-500'
                        }`}>
                          {msg.isEdited && (
                            <span className="italic text-[9px] opacity-80">(tahrirlangan)</span>
                          )}
                          <span>{formatTime(msg.timestamp)}</span>
                          {isMe && <CheckCheck size={13} className="text-emerald-200" />}
                        </div>
                      </div>

                      {canAdminEdit && !isMe && (
                        <div className="opacity-70 sm:opacity-0 group-hover/msg:opacity-100 flex items-center gap-1 transition-opacity">
                          <button
                            onClick={() => handleStartEdit(msg)}
                            className="p-1.5 rounded-lg bg-slate-200/80 dark:bg-slate-800/80 hover:bg-amber-100 dark:hover:bg-amber-950 text-slate-500 hover:text-amber-600 transition-all shadow-xs"
                            title="Admin: Xabarni tahrirlash"
                          >
                            <Edit3 size={13} />
                          </button>
                          <button
                            onClick={() => handleDeleteMessage(msg.id)}
                            className="p-1.5 rounded-lg bg-slate-200/80 dark:bg-slate-800/80 hover:bg-rose-100 dark:hover:bg-rose-950 text-slate-500 hover:text-rose-600 transition-all shadow-xs"
                            title="Admin: Xabarni o'chirish"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Men yuborgan xabarlarning avatari (ixtiyoriy, eng pastki burchakda) */}
                  {isMe && (
                    <div className="w-8 md:w-9 flex-shrink-0">
                      {!isSameSender ? (
                        <img 
                          src={user.avatar || 'https://api.dicebear.com/7.x/adventurer/svg?seed=Abbos'} 
                          alt={user.name}
                          className="w-8 h-8 md:w-9 md:h-9 rounded-xl object-cover shadow-sm border border-emerald-500/40 bg-emerald-50"
                        />
                      ) : (
                        <div className="w-8 md:w-9" />
                      )}
                    </div>
                  )}

                </div>
              </React.Fragment>
            );
          })
        )}
        <div ref={chatEndRef} />
      </div>

      {/* 3. ENG PASTGA TUSHISH TUGMASI */}
      {showScrollBottom && (
        <button
          onClick={scrollToBottom}
          className="absolute bottom-28 md:bottom-32 right-5 z-40 p-2.5 bg-emerald-600 text-white rounded-full shadow-xl hover:bg-emerald-700 active:scale-95 transition-all flex items-center justify-center animate-bounce"
          title="Oxirgi xabarga tushish"
        >
          <ChevronDown size={20} />
        </button>
      )}

      {/* 4. TANLANGAN RASMNI YUBORISHDAN OLDIN KO'RIB CHIQISH DRAWERI */}
      {selectedImagePreview && (
        <div className="px-4 py-2 bg-emerald-50 dark:bg-emerald-950/40 border-t border-emerald-200 dark:border-emerald-800/50 flex items-center justify-between gap-3 animate-in slide-in-from-bottom duration-200">
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12 rounded-xl overflow-hidden border-2 border-emerald-500">
              <img src={selectedImagePreview} alt="Preview" className="w-full h-full object-cover" />
            </div>
            <div>
              <p className="text-xs font-bold text-emerald-900 dark:text-emerald-200">Rasm biriktirildi</p>
              <p className="text-[10px] text-emerald-700 dark:text-emerald-400">Izoh yozing yoki darhol yuboring</p>
            </div>
          </div>
          <button
            onClick={() => setSelectedImagePreview(null)}
            className="p-1.5 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-200/50 rounded-lg transition-all"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {compressingImage && (
        <div className="px-4 py-2 bg-emerald-50 dark:bg-emerald-950/40 border-t border-emerald-200 dark:border-emerald-800/50 flex items-center gap-3 animate-pulse">
          <Loader2 className="animate-spin text-emerald-600 dark:text-emerald-400" size={18} />
          <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-200">Rasm siqilmoqda va tayyorlanmoqda...</p>
        </div>
      )}

      {/* 5. TEZKOR EKO-EMOJILAR VA MATNLAR PANELI */}
      <div className="px-3 md:px-6 py-2 bg-white/70 dark:bg-slate-900/70 border-t border-slate-200/50 dark:border-slate-800/50 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {ECO_EMOJIS.map((emoji) => (
          <button
            key={emoji}
            type="button"
            onClick={() => addEmoji(emoji)}
            className="px-2.5 py-1 text-sm bg-slate-100 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-950/60 rounded-lg active:scale-90 transition-all flex-shrink-0"
          >
            {emoji}
          </button>
        ))}

        <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-1 flex-shrink-0" />

        {QUICK_PROMPTS.slice(0, 3).map((prompt, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setInputText(prompt)}
            className="px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg whitespace-nowrap active:scale-95 transition-all flex-shrink-0"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* 6. ZAMONAVIY VA QULAY KIRITISH MAYDONI */}
      <footer className="relative z-30 p-3 md:p-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-slate-200/70 dark:border-slate-800/70">
        <div className="flex items-center gap-2 md:gap-3 max-w-4xl mx-auto">
          
          {/* Rasm tanlash tugmasi */}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            className="hidden" 
            accept="image/*" 
          />
          <button 
            type="button"
            disabled={compressingImage}
            onClick={() => fileInputRef.current?.click()} 
            className="p-3 text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 rounded-2xl transition-all active:scale-95 flex-shrink-0 disabled:opacity-50"
            title="Rasm yuborish"
          >
            {compressingImage ? <Loader2 size={20} className="animate-spin text-emerald-600 dark:text-emerald-400" /> : <Camera size={20} />}
          </button>

          {/* Matn kiritish inputi */}
          <div className="flex-grow relative">
            <input 
              ref={inputRef}
              type="text" 
              value={inputText} 
              onChange={e => setInputText(e.target.value)} 
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendText();
                }
              }}
              placeholder={selectedImagePreview ? "Rasm haqida fikringizni yozing..." : "Fikringiz yoki taklifingizni yozing..."} 
              className="w-full pl-4 pr-10 py-3 bg-slate-100 dark:bg-slate-800/90 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 rounded-2xl text-sm md:text-base outline-none border border-transparent focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-800 transition-all font-medium"
            />

            {/* Matnni tozalash tugmasi (agar matn bo'lsa) */}
            {inputText && (
              <button
                type="button"
                onClick={() => setInputText('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Yuborish tugmasi */}
          <button 
            type="button"
            onClick={handleSendText} 
            disabled={loading || (!inputText.trim() && !selectedImagePreview)} 
            className="p-3 bg-gradient-to-tr from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-2xl shadow-md shadow-emerald-600/30 hover:shadow-emerald-600/50 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95 flex-shrink-0 flex items-center justify-center min-w-[46px]"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <Send size={20} />
            )}
          </button>
        </div>
      </footer>

      {/* 7. RASMNI TO'LIQ KO'RISH (LIGHTBOX MODAL) */}
      {activeLightboxImg && (
        <div className="fixed inset-0 z-[120] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="relative max-w-4xl max-h-[90vh] flex flex-col items-center">
            <button
              onClick={() => setActiveLightboxImg(null)}
              className="absolute -top-12 right-0 p-2 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-all"
            >
              <X size={24} />
            </button>
            <img 
              src={activeLightboxImg} 
              alt="Kattalashtirilgan rasm" 
              className="max-w-full max-h-[82vh] object-contain rounded-2xl shadow-2xl border border-white/10"
            />
          </div>
        </div>
      )}

      {/* 8. MA'LUMOT VA QOIDALAR MODALI */}
      {showInfoModal && (
        <div className="fixed inset-0 z-[120] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                <Leaf size={22} />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Eko-Chat Qoidalari</h3>
              </div>
              <button 
                onClick={() => setShowInfoModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
              <p className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">1.</span>
                <span>Ushbu chat Tayloq tumani 27-maktab o'quvchilari va ekologiya faollari o'rtasida fikr almashish uchun mo'ljallangan.</span>
              </p>
              <p className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">2.</span>
                <span>Ko'chat ekish, chiqindilarni saralash va tabiatni asrash bo'yicha suratlar va yangiliklar ulashing.</span>
              </p>
              <p className="flex items-start gap-2">
                <span className="text-emerald-500 font-bold">3.</span>
                <span>O'zaro hurmat saqlang va faqat ekologiyaga oid mavzularda suhbatlashing.</span>
              </p>
            </div>

            <button
              onClick={() => setShowInfoModal(false)}
              className="mt-6 w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition-all shadow-md"
            >
              Tushunarli
            </button>
          </div>
        </div>
      )}

      {/* 9. ADMIN TAHRIRLASH MODALI */}
      {editingMessage && (
        <div className="fixed inset-0 z-[130] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full shadow-2xl border border-slate-200 dark:border-slate-800 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-500/10 text-amber-500 rounded-xl">
                  <Edit3 size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Admin: Xabarni Tahrirlash</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Muallif: <span className="font-semibold text-slate-700 dark:text-slate-300">{editingMessage.senderName}</span>
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setEditingMessage(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
                  Xabar matni:
                </label>
                <textarea
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  rows={4}
                  className="w-full p-3.5 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white rounded-2xl text-sm outline-none border border-slate-200 dark:border-slate-700 focus:border-emerald-500 font-medium resize-none"
                  placeholder="Xabar matnini kiriting..."
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleDeleteMessage(editingMessage.id)}
                  className="px-4 py-2.5 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
                >
                  <Trash2 size={15} /> O'chirish
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingMessage(null)}
                    className="px-4 py-2.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-xs font-bold transition-all"
                  >
                    Bekor qilish
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveEdit}
                    disabled={editLoading || !editText.trim()}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2"
                  >
                    {editLoading ? <Loader2 size={14} className="animate-spin" /> : "Saqlash"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default CommunityChat;
