import React, { useState } from 'react';
import { EcoArticle } from '../types';
import { BookOpen, Calendar, ArrowRight, Globe, Info, X, Search } from 'lucide-react';

interface EcoInfoProps {
  articles: EcoArticle[];
}

const EcoInfo: React.FC<EcoInfoProps> = ({ articles }) => {
  const [selectedArticle, setSelectedArticle] = useState<EcoArticle | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredArticles = articles.filter(a =>
    a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.excerpt.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="pt-2 pb-16 animate-fade-in">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 sm:mb-12">
          <div className="inline-flex items-center gap-2 text-[#C6F432] text-xs font-bold uppercase tracking-widest mb-3">
            <BookOpen size={14} /> Bilimlar xazinasi
          </div>
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-5">
            <div>
              <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-white tracking-tight mb-2 leading-tight">
                Eko <span className="text-[#C6F432]">Kutubxona</span>
              </h2>
              <p className="text-sm sm:text-lg text-white/60 font-medium">
                Tabiatni asrash bo'yicha eng muhim qo'llanmalar to'plami.
              </p>
            </div>
            <div className="relative w-full lg:max-w-sm">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
              <input
                type="text"
                placeholder="Mavzu qidirish..."
                className="w-full min-h-[48px] pl-11 pr-4 py-3 bg-[#141416] rounded-2xl border border-white/10 font-semibold text-sm text-white placeholder:text-white/40 outline-none focus:border-[#C6F432] transition-colors"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        {filteredArticles.length === 0 ? (
          <div className="text-center py-16 bg-[#141416] rounded-3xl border border-dashed border-white/15">
            <BookOpen size={52} className="mx-auto text-white/20 mb-4" />
            <p className="text-white/50 font-bold uppercase text-xs tracking-wider">Ma'lumot topilmadi</p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6 sm:gap-8">
            <div className="lg:col-span-2 space-y-5 sm:space-y-6">
              {filteredArticles.map((article) => (
                <div
                  key={article.id}
                  onClick={() => setSelectedArticle(article)}
                  className="bg-[#141416] rounded-3xl overflow-hidden border border-white/10 shadow-lg hover:border-[#C6F432]/40 transition-all group flex flex-col sm:flex-row cursor-pointer"
                >
                  <div className="sm:w-1/3 h-48 sm:h-auto overflow-hidden relative bg-[#0B0B0C] shrink-0">
                    <img
                      src={article.image}
                      alt={article.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-5 sm:p-7 sm:w-2/3 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-3 mb-3">
                        <span className="text-[#C6F432] text-[11px] font-bold uppercase tracking-wider">
                          {article.category}
                        </span>
                        <span className="text-white/25">•</span>
                        <span className="flex items-center gap-1 text-white/50 text-xs font-semibold">
                          <Calendar size={13} /> {article.date || 'Nashr'}
                        </span>
                      </div>
                      <h3 className="text-lg sm:text-xl font-black text-white mb-2 leading-snug group-hover:text-[#C6F432] transition-colors">
                        {article.title}
                      </h3>
                      <p className="text-white/65 text-sm mb-4 leading-relaxed font-medium line-clamp-2">
                        {article.excerpt}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setSelectedArticle(article); }}
                      className="min-h-[44px] flex items-center gap-2 text-[#C6F432] font-bold group-hover:gap-3.5 transition-all uppercase text-xs tracking-wider self-start"
                    >
                      Batafsil ma'lumot <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <div className="p-6 sm:p-8 bg-[#121214] text-white rounded-3xl shadow-xl border border-white/10 relative overflow-hidden">
                <div className="absolute -top-4 -right-4 opacity-10 pointer-events-none text-[#C6F432]">
                  <Globe size={140} strokeWidth={0.75} />
                </div>
                <h4 className="text-xl font-black mb-6 relative z-10 flex items-center gap-2.5">
                  <Info size={20} className="text-[#C6F432]" /> Qisqa Faktlar
                </h4>
                <div className="space-y-4 relative z-10">
                  <FactCard title="Daraxtlar" text="Bitta katta daraxt yiliga 22 kg karbonat angidridni yuta oladi." />
                  <FactCard title="Suv" text="Dunyo suvining faqat 2.5% qismi ichishga yaroqli chuchuk suvdir." />
                  <FactCard title="Plastik" text="Har yili okeanlarga 8 million tonna plastik chiqindi tushadi." />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Batafsil Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-[150] flex items-end sm:items-center justify-center sm:p-6">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setSelectedArticle(null)} />
          <div className="relative bg-[#121214] w-full max-w-3xl max-h-[92svh] overflow-y-auto no-scrollbar rounded-t-3xl sm:rounded-3xl shadow-2xl border border-white/15">
            <button
              type="button"
              onClick={() => setSelectedArticle(null)}
              aria-label="Yopish"
              className="absolute top-4 right-4 z-50 min-w-[44px] min-h-[44px] flex items-center justify-center bg-[#0B0B0C]/90 text-white hover:bg-[#C6F432] hover:text-[#0B0B0C] backdrop-blur rounded-full shadow-lg border border-white/15 transition-colors"
            >
              <X size={20} />
            </button>

            <div className="h-56 sm:h-80 w-full relative bg-[#0B0B0C]">
              <img src={selectedArticle.image} className="w-full h-full object-cover" alt={selectedArticle.title} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#121214] via-transparent to-transparent" />
            </div>

            <div className="p-6 sm:p-10 -mt-10 relative z-10">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <span className="px-3.5 py-1.5 bg-[#C6F432] text-[#0B0B0C] rounded-lg font-bold text-xs uppercase tracking-wider">
                  {selectedArticle.category}
                </span>
                <span className="text-white/60 text-xs sm:text-sm font-semibold flex items-center gap-1.5">
                  <Calendar size={15} /> {selectedArticle.date}
                </span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-black text-white mb-5 tracking-tight leading-tight">
                {selectedArticle.title}
              </h2>
              <div className="text-white/75 font-medium text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
                {selectedArticle.content || selectedArticle.excerpt}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const FactCard = ({ title, text }: { title: string; text: string }) => (
  <div className="p-4 rounded-2xl bg-[#0B0B0C] border border-white/10">
    <p className="text-xs font-black uppercase tracking-wider mb-1 text-[#C6F432]">{title}</p>
    <p className="text-sm font-medium text-white/75 leading-relaxed">{text}</p>
  </div>
);

export default EcoInfo;
