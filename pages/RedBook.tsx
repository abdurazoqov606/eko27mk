import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { ShieldAlert, Leaf, Dog } from 'lucide-react';
import { RedBookConfig } from '../types';

const RedBook: React.FC = () => {
  const [config, setConfig] = useState<RedBookConfig>({
    history: "O'zbekiston Qizil kitobi 1979-yil 23-iyunda O'zbekiston SSR Vazirlar Kengashining qarori bilan tashkil etilgan.",
    updates: "Oxirgi 2019-yilgi nashrda 209 tur hayvon va 314 tur o'simlik kiritilgan.",
    plantsPdfUrl: "https://eco.gov.uz/oz/site/red-book",
    animalsPdfUrl: "https://eco.gov.uz/oz/site/red-book",
    lastUpdated: "2024"
  });

  useEffect(() => {
    const unsub = onSnapshot(doc(db, "settings", "red_book_config"), (d) => {
      if (d.exists()) setConfig(prev => ({ ...prev, ...d.data() }));
    });
    return () => unsub();
  }, []);

  return (
    <div className="pt-2 pb-16 animate-fade-in">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8 sm:mb-12">
          <div className="inline-flex items-center gap-2 text-[#C6F432] text-xs font-bold uppercase tracking-widest mb-3">
            <ShieldAlert size={14} /> Davlat muhofazasi
          </div>
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
            <div>
              <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-white tracking-tight mb-2 leading-tight uppercase">
                Qizil <span className="text-[#C6F432]">Kitob</span>
              </h2>
              <p className="text-sm sm:text-lg text-white/60 font-medium max-w-2xl leading-relaxed">
                Tabiat genofondini asrashning ilmiy va huquqiy asosi.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
              <a
                href={config.plantsPdfUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] flex items-center justify-center gap-3 px-6 py-3.5 bg-[#C6F432] text-[#0B0B0C] rounded-2xl font-bold uppercase text-xs tracking-wider shadow-lg hover:bg-[#d5f75c] transition-all"
              >
                <Leaf size={18} /> O'simliklar (PDF)
              </a>
              <a
                href={config.animalsPdfUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] flex items-center justify-center gap-3 px-6 py-3.5 bg-white text-[#0B0B0C] rounded-2xl font-bold uppercase text-xs tracking-wider shadow-lg hover:bg-[#C6F432] transition-all"
              >
                <Dog size={18} /> Hayvonlar (PDF)
              </a>
            </div>
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid lg:grid-cols-2 gap-5 sm:gap-7 mb-12">
          <div className="bg-[#141416] rounded-3xl p-6 sm:p-9 shadow-lg border border-white/10">
            <h3 className="text-xl sm:text-2xl font-black text-white mb-4 uppercase tracking-tight">
              Tarixi va maqsadi
            </h3>
            <p className="text-white/70 font-medium leading-relaxed text-sm sm:text-base">
              {config.history}
            </p>
          </div>
          <div className="bg-[#141416] rounded-3xl p-6 sm:p-9 shadow-lg border border-white/10">
            <h3 className="text-xl sm:text-2xl font-black text-white mb-4 uppercase tracking-tight">
              Yangilanishlar
            </h3>
            <p className="text-white/70 font-medium leading-relaxed text-sm sm:text-base">
              {config.updates}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RedBook;
