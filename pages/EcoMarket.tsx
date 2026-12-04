import React, { useState, useEffect, useRef, useMemo } from 'react';
import { db } from '../firebase';
import { collection, onSnapshot, query, orderBy, addDoc, serverTimestamp } from 'firebase/firestore';
import { User, MarketItem } from '../types';
import { compressImage } from '../utils/imageCompressor';
import {
  ShoppingBag,
  Package,
  ArrowRight,
  Plus,
  X,
  Camera,
  Phone,
  Search,
  Loader2,
  Tag,
  Smartphone,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

interface MarketProps {
  user: User | null;
  onLogin: () => void;
}

const CATEGORIES = [
  'Barchasi',
  "Ko'chatlar",
  'Ikkinchi hayot',
  'Eko-hunarmandchilik',
  'Qayta ishlanadiganlar',
  'Boshqa',
];

const EcoMarket: React.FC<MarketProps> = ({ user, onLogin }) => {
  const [items, setItems] = useState<MarketItem[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Barchasi');
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    phone: '',
    description: '',
    category: "Ko'chatlar",
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const q = query(collection(db, 'market_items'), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setItems(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as MarketItem)));
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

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
    if (!user) {
      onLogin();
      return;
    }
    if (!previewImage) {
      setModalError('Iltimos, mahsulot rasmini yuklang.');
      return;
    }

    setLoading(true);
    setModalError(null);
    try {
      await addDoc(collection(db, 'market_items'), {
        name: formData.name.trim(),
        price: formData.price.trim(),
        phone: formData.phone.trim(),
        description: formData.description.trim(),
        category: formData.category,
        image: previewImage,
        sellerName: user.name,
        sellerId: user.id,
        timestamp: serverTimestamp(),
      });
      setShowAddModal(false);
      setFormData({ name: '', price: '', phone: '', description: '', category: "Ko'chatlar" });
      setPreviewImage(null);
      setToast({ type: 'success', text: "E'loningiz muvaffaqiyatli joylandi!" });
    } catch (err: any) {
      console.error('Market item save error:', err?.message || String(err));
      setModalError("E'lonni saqlashda xatolik yuz berdi. Qayta urinib ko'ring.");
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesCat = selectedCategory === 'Barchasi' || item.category === selectedCategory;
      const q = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [items, selectedCategory, searchTerm]);

  return (
    <div className="max-w-7xl mx-auto animate-fade-in pb-16 text-white">
      {toast && (
        <div
          className={`mb-5 p-3.5 rounded-2xl border flex items-center gap-2.5 text-sm font-semibold ${
            toast.type === 'success'
              ? 'bg-[#C6F432]/15 border-[#C6F432]/40 text-[#C6F432]'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}
        >
          {toast.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Header Section */}
      <div className="mb-6 sm:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            Eko <span className="text-[#C6F432]">Bozor</span>
          </h2>
          <p className="text-white/60 font-medium text-sm sm:text-base mt-1.5 max-w-xl">
            Tabiatga foydali mahsulotlar, ko'chatlar va qayta ishlangan buyumlar savdosi.
          </p>
        </div>

        <button
          type="button"
          onClick={() => (user ? setShowAddModal(true) : onLogin())}
          className="min-h-[48px] w-full sm:w-auto px-6 py-3 bg-[#C6F432] hover:bg-[#d5f75c] text-[#0B0B0C] rounded-xl font-bold text-sm sm:text-base shadow-[0_12px_32px_-8px_rgba(198,244,50,0.35)] transition-colors flex items-center justify-center gap-2 shrink-0 active:scale-[0.99]"
        >
          <Plus size={20} />
          E'lon joylash
        </button>
      </div>

      {/* Search & Category Filters */}
      <div className="space-y-3 mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
            <input
              type="text"
              placeholder="Mahsulot qidirish..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full min-h-[46px] pl-11 pr-4 py-2.5 bg-[#141416] rounded-xl border border-white/15 text-sm font-medium text-white placeholder:text-white/35 outline-none focus:border-[#C6F432]"
            />
          </div>
          <div className="inline-flex items-center gap-2 text-xs font-bold text-white/65 font-mono-num">
            <Package size={15} className="text-[#C6F432]" />
            <span>{filteredItems.length} ta faol e'lon</span>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#C6F432] text-[#0B0B0C]'
                  : 'bg-[#141416] text-white/70 border border-white/10 hover:border-[#C6F432]/50 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Market Grid */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-16 sm:py-24 bg-[#141416] rounded-3xl border border-dashed border-white/15">
          <ShoppingBag size={52} className="mx-auto text-white/25 mb-4" />
          <p className="text-white/55 font-bold text-sm">
            Hozircha bu bo'limda e'lonlar mavjud emas
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="bg-[#141416] rounded-3xl overflow-hidden border border-white/10 hover:border-[#C6F432]/40 transition-colors flex flex-col"
            >
              <div className="h-52 sm:h-56 relative overflow-hidden bg-[#0B0B0C]">
                <img
                  src={item.image}
                  className="w-full h-full object-cover"
                  alt={item.name}
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141416] via-transparent to-transparent opacity-60" />
              </div>

              <div className="p-5 flex-grow flex flex-col">
                <div className="text-[11px] font-semibold text-[#C6F432] mb-1 truncate">
                  {item.category}
                </div>
                <h3 className="text-lg font-bold text-white leading-snug truncate mb-1.5">
                  {item.name}
                </h3>
                <p className="text-white/60 text-xs sm:text-sm leading-relaxed mb-4 line-clamp-2">
                  {item.description}
                </p>

                <div className="mt-auto space-y-3.5 pt-3 border-t border-white/10">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold text-white/45 block">Narxi</span>
                      <span className="text-xl font-black text-[#C6F432] font-mono-num">
                        {item.price} <span className="text-xs font-bold text-white/80">so'm</span>
                      </span>
                    </div>
                    <div className="text-right min-w-0">
                      <span className="text-[10px] font-bold text-white/45 block">Sotuvchi</span>
                      <span className="font-bold text-white text-xs truncate block max-w-[110px]">
                        {item.sellerName}
                      </span>
                    </div>
                  </div>
                  <a
                    href={`tel:${item.phone}`}
                    className="w-full min-h-[44px] py-2.5 bg-white hover:bg-[#C6F432] text-[#0B0B0C] rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                  >
                    <Phone size={15} /> {item.phone}
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Ad Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center sm:p-4">
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
            onClick={() => setShowAddModal(false)}
          />
          <div className="relative bg-[#121214] text-white w-full sm:max-w-2xl rounded-t-3xl sm:rounded-3xl shadow-2xl border border-white/15 overflow-y-auto max-h-[92svh] no-scrollbar">
            <div className="sticky top-0 z-10 bg-[#121214]/95 backdrop-blur-md px-5 sm:px-7 py-4 border-b border-white/10 flex justify-between items-center">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-[#C6F432]/15 text-[#C6F432] rounded-xl">
                  <Tag size={20} />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-white">
                  E'lon berish
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Yopish"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl bg-white/5 border border-white/15 text-white/70 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 sm:p-7 space-y-5">
              <div className="grid sm:grid-cols-2 gap-5">
                {/* Photo Upload */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={compressing}
                  className={`border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all h-52 sm:h-full min-h-[200px] relative overflow-hidden ${
                    previewImage
                      ? 'border-[#C6F432] bg-[#C6F432]/5'
                      : 'border-white/20 bg-[#0B0B0C] hover:border-[#C6F432]/60'
                  }`}
                >
                  {compressing ? (
                    <Loader2 size={32} className="animate-spin text-[#C6F432]" />
                  ) : previewImage ? (
                    <img src={previewImage} className="w-full h-full object-cover" alt="Preview" />
                  ) : (
                    <div className="text-center p-4">
                      <Camera size={34} className="mx-auto text-[#C6F432] mb-2" />
                      <p className="text-xs font-bold text-white/65">
                        Galereyadan rasm tanlash
                      </p>
                    </div>
                  )}
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept="image/*"
                  />
                </button>

                {/* Form Details */}
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-white/75 block mb-1">
                      Mahsulot nomi
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="Masalan: Uy ko'chati"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full min-h-[46px] px-4 py-2.5 bg-[#0B0B0C] border border-white/15 rounded-xl font-medium text-sm text-white placeholder:text-white/35 outline-none focus:border-[#C6F432]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-white/75 block mb-1">
                        Narxi (so'm)
                      </label>
                      <input
                        required
                        type="text"
                        placeholder="50 000"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        className="w-full min-h-[46px] px-4 py-2.5 bg-[#0B0B0C] border border-white/15 rounded-xl font-medium text-sm text-white placeholder:text-white/35 outline-none focus:border-[#C6F432]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-white/75 block mb-1">
                        Turkum
                      </label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full min-h-[46px] px-3 py-2.5 bg-[#0B0B0C] border border-white/15 rounded-xl font-semibold text-xs text-white outline-none focus:border-[#C6F432]"
                      >
                        {CATEGORIES.filter((c) => c !== 'Barchasi').map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-white/75 block mb-1">
                      Telefon raqam
                    </label>
                    <div className="relative">
                      <Smartphone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" size={16} />
                      <input
                        required
                        type="tel"
                        placeholder="+998 90 123 45 67"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full min-h-[46px] pl-10 pr-4 py-2.5 bg-[#0B0B0C] border border-white/15 rounded-xl font-medium text-sm text-white placeholder:text-white/35 outline-none focus:border-[#C6F432]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-white/75 block mb-1">
                  Tavsif
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Mahsulot haqida qisqacha ma'lumot..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full p-4 bg-[#0B0B0C] border border-white/15 rounded-2xl text-sm text-white placeholder:text-white/35 outline-none focus:border-[#C6F432] resize-none"
                />
              </div>

              {modalError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold">
                  {modalError}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || compressing || !previewImage}
                className="w-full min-h-[50px] py-3.5 bg-[#C6F432] hover:bg-[#d5f75c] text-[#0B0B0C] rounded-xl font-bold text-base flex items-center justify-center gap-2 transition-colors disabled:opacity-45"
              >
                {loading ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <>
                    E'lonni joylash <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EcoMarket;

