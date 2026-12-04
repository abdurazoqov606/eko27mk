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

const EKO_GLYPHS = ['E', 'K', 'O'];
const NUM_GLYPHS = ['2', '7'];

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
    <div className="h-[100dvh] bg-[#0B0B0C] text-white flex flex-col overflow-hidden selection:bg-[#C6F432]/30 selection:text-[#C6F432]">
      {/* 1. CLEAN 3-ZONE TOP BAR (60% Midnight Black, 30% Pure White, 10% Lime Green) */}
      <header className="relative z-40 shrink-0 bg-[#0B0B0C]/80 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
          <div className="flex items-center gap-2.5 shrink-0">
            {onOpenMenu && (
              <button
                type="button"
                onClick={onOpenMenu}
                aria-label="Menyuni ochish"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white hover:border-[#C6F432]/70 hover:text-[#C6F432] transition-colors shrink-0"
              >
                <Menu size={19} />
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate(AppSection.HOME)}
              className="font-display text-lg sm:text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 min-h-[44px] px-1 inline-flex items-center"
            >
              EKO <span className="text-[#C6F432] ml-1">27</span>
            </button>
          </div>

          <nav aria-label="Asosiy navigatsiya" className="hidden lg:flex items-center gap-7">
            {topNavLinks.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="text-sm font-medium text-white/75 hover:text-[#C6F432] hover:underline underline-offset-8 decoration-[#C6F432]/70 transition-colors whitespace-nowrap shrink-0 py-2"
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
                className="min-h-[44px] inline-flex items-center gap-2 pl-2 pr-3.5 py-1.5 rounded-xl bg-white text-[#0B0B0C] text-xs sm:text-sm font-bold hover:bg-[#C6F432] transition-colors whitespace-nowrap shrink-0"
              >
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-7 h-7 rounded-lg object-cover border border-[#0B0B0C]/20 shrink-0"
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
                className="min-h-[44px] inline-flex items-center justify-center px-5 py-2 rounded-xl bg-white text-[#0B0B0C] text-xs sm:text-sm font-bold hover:bg-[#C6F432] transition-colors whitespace-nowrap shrink-0"
              >
                Kirish
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 2. SHOWREEL STAGE: FLUTED LIME MOTION BACKDROP + KINETIC LEAF + EKO 27 */}
      <main className="relative flex-1 min-h-0 flex flex-col justify-end overflow-hidden pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pb-10">
        <style>{`
          @keyframes reelRuleWipe {
            0% {
              opacity: 0;
              transform: scaleX(0);
            }
            20% {
              opacity: 1;
            }
            100% {
              opacity: 0.9;
              transform: scaleX(1);
            }
          }
          @keyframes reelGlyphRise {
            0% {
              opacity: 0;
              transform: translateY(115%) scaleY(1.18);
              filter: blur(8px);
            }
            65% {
              opacity: 1;
              filter: blur(0px);
            }
            100% {
              opacity: 1;
              transform: translateY(0%) scaleY(1);
              filter: blur(0px);
            }
          }
          @keyframes reelTitleSettle {
            0% {
              letter-spacing: 0.16em;
            }
            100% {
              letter-spacing: -0.025em;
            }
          }
          @keyframes reelSheenSweep {
            0% {
              opacity: 0;
              transform: translateX(-140%) skewX(-18deg);
            }
            25% {
              opacity: 0.85;
            }
            100% {
              opacity: 0;
              transform: translateX(260%) skewX(-18deg);
            }
          }
          @keyframes reelMaskSlide {
            0% {
              opacity: 0;
              transform: translateY(100%);
              filter: blur(5px);
            }
            100% {
              opacity: 1;
              transform: translateY(0%);
              filter: blur(0px);
            }
          }
          @keyframes reelButtonPop {
            0% {
              opacity: 0;
              transform: translateY(20px) scale(0.94);
              filter: blur(4px);
            }
            100% {
              opacity: 1;
              transform: translateY(0) scale(1);
              filter: blur(0px);
            }
          }
          @keyframes reelCornerIn {
            0% {
              opacity: 0;
              transform: scale(1.12);
            }
            100% {
              opacity: 0.45;
              transform: scale(1);
            }
          }
          .reel-rule {
            opacity: 0;
            transform-origin: center;
            animation: reelRuleWipe 0.95s cubic-bezier(0.16, 1, 0.3, 1) 1.05s forwards;
          }
          .reel-title-wrap {
            animation: reelTitleSettle 1.35s cubic-bezier(0.16, 1, 0.3, 1) 1.2s both;
          }
          .reel-glyph {
            display: inline-block;
            opacity: 0;
            animation: reelGlyphRise 0.88s cubic-bezier(0.16, 1, 0.3, 1) var(--glyph-delay, 1.2s) forwards;
          }
          .reel-sheen {
            opacity: 0;
            animation: reelSheenSweep 1.1s cubic-bezier(0.22, 1, 0.36, 1) 2.25s forwards;
          }
          .reel-sub {
            opacity: 0;
            animation: reelMaskSlide 0.95s cubic-bezier(0.16, 1, 0.3, 1) 1.92s forwards;
          }
          .reel-cta-1 {
            opacity: 0;
            animation: reelButtonPop 0.8s cubic-bezier(0.16, 1, 0.3, 1) 2.15s forwards;
          }
          .reel-cta-2 {
            opacity: 0;
            animation: reelButtonPop 0.8s cubic-bezier(0.16, 1, 0.3, 1) 2.30s forwards;
          }
          .reel-corner {
            opacity: 0;
            animation: reelCornerIn 1.1s cubic-bezier(0.16, 1, 0.3, 1) 0.4s forwards;
          }
          @media (prefers-reduced-motion: reduce) {
            .reel-rule,
            .reel-glyph,
            .reel-sub,
            .reel-cta-1,
            .reel-cta-2,
            .reel-corner {
              opacity: 1 !important;
              animation: none !important;
              transform: none !important;
              filter: none !important;
            }
            .reel-title-wrap {
              animation: none !important;
              letter-spacing: -0.025em !important;
            }
            .reel-sheen {
              display: none !important;
            }
          }
        `}</style>

        {/* Full-bleed Dynamic Fluted Lime Backdrop + Kinetic Leaf Spheres */}
        <div className="absolute inset-0 z-0">
          <LeafSphereCanvas />
        </div>

        {/* Measured bottom scrim matching Midnight Black #0B0B0C so typography pops sharply */}
        <div
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,11,12,0.0) 0%, rgba(11,11,12,0.0) 48%, rgba(11,11,12,0.62) 78%, rgba(11,11,12,0.92) 100%)',
          }}
        />

        {/* Subtle Precision Frame Brackets */}
        <div className="pointer-events-none absolute inset-3 sm:inset-6 z-[2]" aria-hidden="true">
          <div className="reel-corner absolute top-0 left-0 w-4 h-4 sm:w-5 sm:h-5 border-t border-l border-[#C6F432]/50" />
          <div className="reel-corner absolute top-0 right-0 w-4 h-4 sm:w-5 sm:h-5 border-t border-r border-[#C6F432]/50" />
          <div className="reel-corner absolute bottom-0 left-0 w-4 h-4 sm:w-5 sm:h-5 border-b border-l border-[#C6F432]/50" />
          <div className="reel-corner absolute bottom-0 right-0 w-4 h-4 sm:w-5 sm:h-5 border-b border-r border-[#C6F432]/50" />
        </div>

        {/* Centered Monumental EKO 27 Kinetic Emblem & Primary Actions */}
        <div className="relative z-10 pointer-events-none max-w-4xl mx-auto w-full px-5 sm:px-6 text-center flex flex-col items-center">
          {/* Laser Horizon Wipe Divider */}
          <div
            className="reel-rule w-28 sm:w-44 h-px mb-3 sm:mb-4"
            style={{
              background:
                'linear-gradient(90deg, rgba(198,244,50,0) 0%, rgba(198,244,50,0.9) 50%, rgba(198,244,50,0) 100%)',
            }}
          />

          {/* Split-Glyph Masked Title + Specular Sheen Sweep */}
          <div className="relative overflow-hidden px-2 py-0.5 mb-2 sm:mb-3">
            <h1
              className="reel-title-wrap font-display font-extrabold leading-none text-white select-none whitespace-nowrap flex items-baseline justify-center"
              style={{ fontSize: 'clamp(3rem, 12vw, 6.75rem)' }}
            >
              <span className="inline-flex">
                {EKO_GLYPHS.map((ch, idx) => (
                  <span key={ch} className="inline-block overflow-hidden">
                    <span
                      className="reel-glyph"
                      style={{ '--glyph-delay': `${1.22 + idx * 0.08}s` } as React.CSSProperties}
                    >
                      {ch}
                    </span>
                  </span>
                ))}
              </span>
              <span className="inline-block w-[0.26em]" aria-hidden="true" />
              <span className="inline-flex text-[#C6F432]">
                {NUM_GLYPHS.map((ch, idx) => (
                  <span key={ch} className="inline-block overflow-hidden">
                    <span
                      className="reel-glyph"
                      style={{ '--glyph-delay': `${1.48 + idx * 0.09}s` } as React.CSSProperties}
                    >
                      {ch}
                    </span>
                  </span>
                ))}
              </span>
            </h1>

            {/* Specular Sheen Light Pass */}
            <div
              aria-hidden="true"
              className="reel-sheen pointer-events-none absolute inset-y-0 left-0 w-24 sm:w-36"
              style={{
                background:
                  'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(198,244,50,0.34) 50%, rgba(255,255,255,0) 100%)',
              }}
            />
          </div>

          {/* Masked Subtitle Wipe */}
          <div className="overflow-hidden mb-5 sm:mb-6">
            <p className="reel-sub text-sm sm:text-lg text-white/80 max-w-md leading-relaxed">
              Tabiatni asrash — bugungi qadamdan boshlanadi
            </p>
          </div>

          {/* Staggered Magnetic CTA Cascade (10% Lime Green primary + Pure White secondary) */}
          <div className="pointer-events-auto w-full max-w-sm sm:max-w-none sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={handleJoin}
              className="reel-cta-1 min-h-[48px] w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3 rounded-xl bg-[#C6F432] text-[#0B0B0C] text-sm sm:text-base font-bold hover:bg-[#d5f75c] active:scale-[0.99] transition-colors whitespace-nowrap shrink-0 shadow-[0_12px_32px_-8px_rgba(198,244,50,0.45)]"
            >
              Qo'shilish
              <ArrowRight size={18} />
            </button>
            <button
              type="button"
              onClick={handleFunding}
              className="reel-cta-2 min-h-[48px] w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl border border-white/25 bg-[#0B0B0C]/65 backdrop-blur-md text-white text-sm sm:text-base font-semibold hover:border-[#C6F432]/65 hover:text-[#C6F432] transition-colors whitespace-nowrap shrink-0"
            >
              <Coins size={17} className="text-[#C6F432]" />
              Homiy bo'lish
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Home;
