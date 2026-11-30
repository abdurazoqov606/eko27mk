import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { MapPin, X } from 'lucide-react';
import { NatureReserve } from '../types';

const NatureReserves: React.FC = () => {
  const [reserves, setReserves] = useState<NatureReserve[]>([]);
  const [selectedReserve, setSelectedReserve] = useState<NatureReserve | null>(null);

  useEffect(() => {
    const unsubReserves = onSnapshot(query(collection(db, "nature_reserves"), orderBy("timestamp", "desc")), (s) => {
      setReserves(s.docs.map(d => ({ id: d.id, ...d.data() } as NatureReserve)));
    });
    return () => unsubReserves();
  }, []);

  return (
    <div className="pt-2 pb-16 animate-fade-in">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3.5 mb-8">
          <div className="p-3 bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 rounded-2xl shrink-0">
            <MapPin size={24} />
          </div>
          <div>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight uppercase">
              Tabiat <span className="text-emerald-600 dark:text-emerald-400">Hududlari</span>
            </h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium text-xs sm:text-sm mt-0.5">
              Vatanimizning eng go'zal va muhofaza etiladigan maskanlari.
            </p>
          </div>
        </div>

        {reserves.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-dashed border-slate-200 dark:border-white/10">
            <MapPin size={48} className="mx-auto text-slate-300 dark:text-slate-700 mb-4" />
            <p className="text-slate-500 dark:text-slate-400 font-bold uppercase text-xs tracking-wider">Ma'lumotlar mavjud emas</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
            {reserves.map((reserve) => (
              <div
                key={reserve.id}
                onClick={() => setSelectedReserve(reserve)}
                className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-lg border border-slate-200 dark:border-white/10 flex flex-col group cursor-pointer hover:-translate-y-1 transition-all"
              >
                <div className="h-48 sm:h-52 overflow-hidden bg-slate-100 dark:bg-slate-800">
                  {reserve.image ? (
                    <img
                      src={reserve.image}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      alt={reserve.title}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-emerald-500/40">
                      <MapPin size={40} />
                    </div>
                  )}
                </div>
                <div className="p-5 sm:p-6">
                  <h4 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white mb-1.5 uppercase truncate">
                    {reserve.title}
                  </h4>
                  <p className="text-slate-600 dark:text-slate-400 font-medium line-clamp-2 text-sm">
                    {reserve.excerpt}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal */}
        {selectedReserve && (
          <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center sm:p-6">
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={() => setSelectedReserve(null)} />
            <div className="relative bg-white dark:bg-slate-900 w-full max-w-3xl rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-white/10 max-h-[92svh] flex flex-col">
              <button
                type="button"
                onClick={() => setSelectedReserve(null)}
                aria-label="Yopish"
                className="absolute top-4 right-4 z-50 min-w-[44px] min-h-[44px] flex items-center justify-center bg-white/90 dark:bg-slate-900/90 rounded-full text-slate-900 dark:text-white shadow-lg"
              >
                <X size={20} />
              </button>
              {selectedReserve.image && (
                <img src={selectedReserve.image} className="w-full h-52 sm:h-64 object-cover shrink-0" alt={selectedReserve.title} />
              )}
              <div className="p-6 sm:p-8 overflow-y-auto no-scrollbar">
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mb-4 uppercase tracking-tight">
                  {selectedReserve.title}
                </h2>
                <div className="text-slate-600 dark:text-slate-300 font-medium text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
                  {selectedReserve.content}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NatureReserves;
