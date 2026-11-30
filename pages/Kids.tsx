import React, { useState } from 'react';
import { Play, Rocket, Sparkles, Gamepad, X } from 'lucide-react';
import { GameItem } from '../types';
import natureHeroBg from '../src/assets/images/bento_uzbek_nature_1795791668879.jpg';

interface KidsProps {
  games: GameItem[];
}

const Kids: React.FC<KidsProps> = ({ games }) => {
  const [activeGameUrl, setActiveGameUrl] = useState<string | null>(null);

  if (activeGameUrl) {
    return (
      <div className="fixed inset-0 z-[150] bg-black flex flex-col">
        <div className="h-14 sm:h-16 bg-slate-950 border-b border-white/10 flex items-center justify-between px-4 sm:px-6 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <Gamepad className="text-emerald-500 shrink-0" size={20} />
            <h2 className="text-white font-black uppercase tracking-wider text-xs sm:text-sm truncate">
              Eko-Sarguzasht Faol
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActiveGameUrl(null)}
            className="min-h-[40px] px-4 sm:px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs uppercase tracking-wider shadow-lg flex items-center gap-1.5 shrink-0"
          >
            <X size={16} /> Chiqish
          </button>
        </div>
        <div className="flex-grow">
          <iframe src={activeGameUrl} className="w-full h-full border-none" title="Eko O'yin" />
        </div>
      </div>
    );
  }

  return (
    <div className="pt-2 pb-16 animate-fade-in">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-indigo-100 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 rounded-xl text-[11px] font-bold uppercase tracking-wider mb-4">
            <Sparkles size={14} /> O'yin orqali ta'lim
          </div>
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            O'yinlar <span className="text-indigo-600 dark:text-indigo-400">Olami</span>
          </h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-sm sm:text-lg mt-2">
            Ekologik bilimlarni qiziqarli o'yinlarda mustahkamlang.
          </p>
        </div>

        {/* Bosh o'yin */}
        <div className="bg-slate-950 rounded-3xl overflow-hidden shadow-2xl border border-white/10 relative group mb-8 sm:mb-12">
          <img
            src={natureHeroBg}
            alt="Eco-Runner 3D"
            className="absolute inset-0 w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />

          <div className="relative z-10 p-6 sm:p-12 md:p-16 flex flex-col items-center text-center">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-emerald-600 text-white rounded-2xl sm:rounded-3xl flex items-center justify-center mb-6 shadow-2xl shadow-emerald-500/20 group-hover:rotate-6 transition-transform duration-500">
              <Rocket size={34} />
            </div>
            <h3 className="text-3xl sm:text-5xl md:text-6xl font-black text-white mb-3 tracking-tight leading-tight">
              Eco-Runner <span className="text-emerald-400">3D</span>
            </h3>
            <p className="text-slate-300 text-sm sm:text-lg font-medium leading-relaxed mb-8 max-w-xl">
              Shaharni chiqindilardan tozalang, to'siqlardan o'ting va tabiatni asrashda o'z hissangizni qo'shing.
            </p>
            <button
              type="button"
              onClick={() => setActiveGameUrl('https://abdurazoqov606.github.io/Uyx/')}
              className="w-full sm:w-auto min-h-[52px] px-8 sm:px-12 py-4 bg-emerald-600 text-white rounded-2xl font-black text-base sm:text-lg shadow-xl shadow-emerald-600/30 hover:bg-emerald-500 active:scale-95 transition-all flex items-center justify-center gap-3"
            >
              HOZIR O'YNA <Play fill="currentColor" size={20} />
            </button>
          </div>
        </div>

        {/* Qo'shimcha o'yinlar (Dinamik) */}
        {games.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
            {games.map((game) => (
              <div
                key={game.id}
                className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-lg border border-slate-200 dark:border-white/10 flex flex-col hover:-translate-y-1 transition-all group"
              >
                <div className="h-48 sm:h-52 relative overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img
                    src={game.image}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    alt={game.title}
                  />
                </div>
                <div className="p-5 sm:p-7 flex flex-col flex-grow">
                  <h4 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white mb-2 leading-tight">
                    {game.title}
                  </h4>
                  <p className="text-slate-600 dark:text-slate-400 font-medium text-sm mb-6 line-clamp-2">
                    {game.description}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveGameUrl(game.url)}
                    className="mt-auto w-full min-h-[44px] py-3 bg-slate-900 dark:bg-indigo-600 text-white rounded-2xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2.5 hover:bg-indigo-600 dark:hover:bg-indigo-500 transition-all shadow-md"
                  >
                    O'ynash <Gamepad size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Kids;
