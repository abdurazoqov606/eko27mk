import React from 'react';
import { AppSection, EcoArticle, User } from '../types';
import LeafSphereCanvas from '../components/LeafSphereCanvas';
import {
  ArrowRight,
  Coins,
  Menu,
  User as UserIcon,
} from 'lucide-react';

interface HomeProps {
  onNavigate: (section: AppSection) => void;
  onAction?: () => void;
  onOpenMenu?: () => void;
  onLogin?: () => void;
  user?: User | null;
  onlineCount?: number;
  registeredCount?: number;
  news?: EcoArticle[];
}

const Home: React.FC<HomeProps> = ({
  onNavigate,
  onAction,
  onOpenMenu,
  onLogin,
  user = null,
}) => {
  const handleFunding = () => {
    if (onAction) onAction();
    window.open('https://t.me/vsf911', '_blank', 'noopener,noreferrer');
  };

  const handleJoin = () => {
    if (onAction) onAction();
    onNavigate(AppSection.COMMUNITY_CHAT);
  };

  const topNavLinks: { id: AppSection; label: string }[] = [
    { id: AppSection.COMMUNITY_CHAT, label: 'Eko-Chat' },
    { id: AppSection.NEWS_FORUM, label: 'Tanlovlar' },
    { id: AppSection.PROBLEMS, label: 'Muammolar' },
    { id: AppSection.RED_BOOK, label: 'Qizil Kitob' },
    { id: AppSection.MARKET, label: 'Eko-Bozor' },
  ];

  return (
    <div className="min-h-screen bg-[#04070a] text-slate-100 flex flex-col overflow-hidden selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* 1. CLEAN 3-ZONE TOP BAR */}
      <header className="relative z-40 bg-[#04070a]/75 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
          <div className="flex items-center gap-2.5 shrink-0">
            {onOpenMenu && (
              <button
                type="button"
                onClick={onOpenMenu}
                aria-label="Menyuni ochish"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 hover:border-emerald-500/50 hover:text-emerald-400 transition-colors shrink-0"
              >
                <Menu size={19} />
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate(AppSection.HOME)}
              className="font-display text-lg sm:text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 min-h-[44px] px-1 inline-flex items-center"
            >
              EKO <span className="text-emerald-400 ml-1">27</span>
            </button>
          </div>

          <nav aria-label="Asosiy navigatsiya" className="hidden lg:flex items-center gap-7">
            {topNavLinks.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="text-sm font-medium text-slate-300 hover:text-emerald-400 hover:underline underline-offset-8 decoration-emerald-400/60 transition-colors whitespace-nowrap shrink-0 py-2"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center shrink-0">
            {user ? (
              <button
                type="button"
                onClick={() => onNavigate(AppSection.PROFILE)}
                className="min-h-[44px] inline-flex items-center gap-2 pl-2 pr-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-semibold hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0"
              >
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-7 h-7 rounded-lg object-cover border border-white/25 shrink-0"
                  />
                ) : (
                  <UserIcon size={15} />
                )}
                <span className="max-w-[100px] sm:max-w-[140px] truncate">{user.name}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => (onLogin ? onLogin() : onNavigate(AppSection.COMMUNITY_CHAT))}
                className="min-h-[44px] inline-flex items-center justify-center px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-semibold hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0"
              >
                Kirish
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 2. PURE FULL-SCREEN MICRO-SPHERE LEAF + MONUMENTAL EKO 27 EMBLEM */}
      <main className="relative flex-1 min-h-[calc(100svh-56px)] sm:min-h-[calc(100svh-64px)] flex flex-col justify-end overflow-hidden pb-10 sm:pb-12">
        <style>{`
          @keyframes heroFadeUp {
            0% { opacity: 0; transform: translateY(18px); }
            100% { opacity: 1; transform: translateY(0); }
          }
          .hero-fade-title {
            opacity: 0;
            animation: heroFadeUp 1.2s cubic-bezier(0.22, 1, 0.36, 1) 0.65s forwards;
          }
          .hero-fade-sub {
            opacity: 0;
            animation: heroFadeUp 1.2s cubic-bezier(0.22, 1, 0.36, 1) 0.95s forwards;
          }
          .hero-fade-actions {
            opacity: 0;
            animation: heroFadeUp 1.2s cubic-bezier(0.22, 1, 0.36, 1) 1.25s forwards;
          }
          @media (prefers-reduced-motion: reduce) {
            .hero-fade-title, .hero-fade-sub, .hero-fade-actions {
              opacity: 1;
              animation: none;
              transform: none;
            }
          }
        `}</style>

        {/* Ultra-dense Interactive Micro-Sphere Leaf */}
        <div className="absolute inset-0 z-0">
          <LeafSphereCanvas />
        </div>

        {/* Measured bottom scrim so the leaf stays bright & untouched above while EKO 27 emblem pops */}
        <div
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              'linear-gradient(180deg, rgba(4,7,10,0.0) 0%, rgba(4,7,10,0.0) 48%, rgba(4,7,10,0.68) 78%, rgba(4,7,10,0.95) 100%)',
          }}
        />

        {/* Centered Monumental EKO 27 Emblem & Primary Actions */}
        <div className="relative z-10 pointer-events-none max-w-4xl mx-auto w-full px-4 sm:px-6 text-center flex flex-col items-center">
          <h1
            className="hero-fade-title font-display font-extrabold tracking-tight leading-none text-white mb-3 sm:mb-4 select-none"
            style={{ fontSize: 'clamp(3.5rem, 11vw, 7.5rem)' }}
          >
            EKO <span className="text-emerald-400">27</span>
          </h1>

          <p className="hero-fade-sub text-sm sm:text-lg text-slate-300 max-w-md mb-6 sm:mb-7 leading-relaxed">
            Tabiatni asrash — bugungi qadamdan boshlanadi
          </p>

          <div className="hero-fade-actions pointer-events-auto w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleJoin}
              className="min-h-[48px] w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl bg-emerald-600 text-white text-sm sm:text-base font-semibold hover:bg-emerald-500 active:scale-[0.99] transition-all whitespace-nowrap shrink-0"
            >
              Qo'shilish
              <ArrowRight size={18} />
            </button>
            <button
              type="button"
              onClick={handleFunding}
              className="min-h-[48px] w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl border border-white/15 bg-slate-950/65 backdrop-blur-md text-slate-100 text-sm sm:text-base font-semibold hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
            >
              <Coins size={17} className="text-amber-400" />
              Homiy bo'lish
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Home;
