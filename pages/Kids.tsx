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
      <div className="fixed inset-0 z-[150] bg-[#0B0B0C] flex flex-col">
        <div className="h-14 sm:h-16 bg-[#121214] border-b border-white/10 flex items-center justify-between px-4 sm:px-6 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <Gamepad className="text-[#C6F432] shrink-0" size={20} />
            <h2 className="text-white font-black uppercase tracking-wider text-xs sm:text-sm truncate">
              Eko-Sarguzasht Faol
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActiveGameUrl(null)}
            className="min-h-[44px] px-4 sm:px-6 py-2 bg-[#C6F432] hover:bg-[#d5f75c] text-[#0B0B0C] rounded-xl font-bold text-xs uppercase tracking-wider shadow-lg flex items-center gap-1.5 shrink-0 transition-colors"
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
          <div className="inline-flex items-center gap-2 text-[#C6F432] text-xs font-bold uppercase tracking-widest mb-3">
            <Sparkles size={14} /> O'yin orqali ta'lim
          </div>
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-white tracking-tight leading-tight">
            O'yinlar <span className="text-[#C6F432]">Olami</span>
          </h2>
          <p className="text-white/60 font-medium text-sm sm:text-lg mt-2">
            Ekologik bilimlarni qiziqarli o'yinlarda mustahkamlang.
          </p>
        </div>

        {/* Bosh o'yin */}
        <div className="bg-[#121214] rounded-3xl overflow-hidden shadow-2xl border border-white/10 relative group mb-8 sm:mb-12">
          <img
            src={natureHeroBg}
            alt="Eco-Runner 3D"
            className="absolute inset-0 w-full h-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-[#0B0B0C]/70 to-transparent" />

          <div className="relative z-10 p-6 sm:p-12 md:p-16 flex flex-col items-center text-center">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-[#C6F432] text-[#0B0B0C] rounded-2xl sm:rounded-3xl flex items-center justify-center mb-6 shadow-[0_12px_36px_rgba(198,244,50,0.22)] group-hover:rotate-6 transition-transform duration-500">
              <Rocket size={34} />
            </div>
            <h3 className="text-3xl sm:text-5xl md:text-6xl font-black text-white mb-3 tracking-tight leading-tight">
              Eco-Runner <span className="text-[#C6F432]">3D</span>
            </h3>
            <p className="text-white/75 text-sm sm:text-lg font-medium leading-relaxed mb-8 max-w-xl">
              Shaharni chiqindilardan tozalang, to'siqlardan o'ting va tabiatni asrashda o'z hissangizni qo'shing.
            </p>
            <button
              type="button"
              onClick={() => setActiveGameUrl('https://abdurazoqov606.github.io/Uyx/')}
              className="w-full sm:w-auto min-h-[52px] px-8 sm:px-12 py-4 bg-[#C6F432] text-[#0B0B0C] rounded-2xl font-black text-base sm:text-lg shadow-[0_12px_32px_rgba(198,244,50,0.2)] hover:bg-[#d5f75c] active:scale-95 transition-all flex items-center justify-center gap-3"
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
                className="bg-[#141416] rounded-3xl overflow-hidden shadow-lg border border-white/10 flex flex-col hover:-translate-y-1 hover:border-[#C6F432]/40 transition-all group"
              >
                <div className="h-48 sm:h-52 relative overflow-hidden bg-[#0B0B0C]">
                  <img
                    src={game.image}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    alt={game.title}
                  />
                </div>
                <div className="p-5 sm:p-7 flex flex-col flex-grow">
                  <h4 className="text-lg sm:text-xl font-black text-white mb-2 leading-tight">
                    {game.title}
                  </h4>
                  <p className="text-white/60 font-medium text-sm mb-6 line-clamp-2">
                    {game.description}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveGameUrl(game.url)}
                    className="mt-auto w-full min-h-[44px] py-3 bg-[#C6F432] hover:bg-[#d5f75c] text-[#0B0B0C] rounded-2xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all shadow-md"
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
