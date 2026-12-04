import React from 'react';
import { AppSection, User } from '../types';
import {
  Home,
  Trophy,
  MessageSquare,
  BookOpen,
  AlertCircle,
  Gamepad2,
  Newspaper,
  HelpCircle,
  X,
  Globe,
  ShoppingBag,
  Settings,
  Book,
  MapPin,
  Video,
  Users,
  User as UserIcon,
  LogIn,
} from 'lucide-react';

interface SidebarProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  user: User | null;
  onLogin: () => void;
  onlineCount: number;
  registeredCount: number;
  onClose: () => void;
}

const LOGO_URL = "https://raw.githubusercontent.com/abdurazoqov606/Hyt/main/IMG_20260201_092843.png";

const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onNavigate,
  user,
  onLogin,
  onlineCount,
  registeredCount,
  onClose,
}) => {
  const menuItems = [
    { id: AppSection.HOME, label: 'Asosiy sahifa', icon: <Home size={18} /> },
    { id: AppSection.MARKET, label: 'Eko-Bozor', icon: <ShoppingBag size={18} /> },
    { id: AppSection.NEWS_FORUM, label: 'Forum & Tanlov', icon: <Trophy size={18} /> },
    { id: AppSection.COMMUNITY_CHAT, label: 'Eko-Chat', icon: <MessageSquare size={18} /> },
    { id: AppSection.NEWS, label: 'Yangiliklar', icon: <Newspaper size={18} /> },
    { id: AppSection.VIDEO_GUIDES, label: "Video Qo'llanma", icon: <Video size={18} /> },
    { id: AppSection.GAMES, label: "O'yinlar", icon: <Gamepad2 size={18} /> },
    { id: AppSection.ECO_INFO, label: 'Kutubxona', icon: <BookOpen size={18} /> },
    { id: AppSection.RED_BOOK, label: 'Qizil Kitob', icon: <Book size={18} /> },
    { id: AppSection.RESERVES, label: "Qo'riqxonalar", icon: <MapPin size={18} /> },
    { id: AppSection.PROBLEMS, label: 'Muammolar', icon: <AlertCircle size={18} /> },
    { id: AppSection.SUPPORT, label: 'Yordam', icon: <HelpCircle size={18} /> },
    { id: AppSection.SETTINGS, label: 'Sozlamalar', icon: <Settings size={18} /> },
  ];

  return (
    <aside className="w-[280px] max-w-[85vw] h-full bg-[#0B0B0C] text-white flex flex-col shrink-0 border-r border-white/10 shadow-2xl relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.04] pointer-events-none">
        <Globe size={380} strokeWidth={0.5} className="text-[#C6F432]" />
      </div>

      <div className="absolute inset-0 bg-gradient-to-b from-[#C6F432]/[0.05] via-transparent to-[#0B0B0C] pointer-events-none z-0" />

      <div className="px-5 pt-5 pb-4 flex flex-col gap-3.5 relative z-10 border-b border-white/10">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 bg-white rounded-xl flex items-center justify-center shadow-lg border-2 border-[#C6F432] overflow-hidden shrink-0">
              <img src={LOGO_URL} className="w-full h-full object-cover" alt="EKO 27" />
            </div>
            <button
              type="button"
              onClick={() => onNavigate(AppSection.ADMIN_PANEL)}
              className="text-left focus:outline-none py-1.5"
            >
              <span className="font-display text-xl font-black tracking-tight uppercase leading-none block text-white">
                EKO <span className="text-[#C6F432]">27</span>
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Menyuni yopish"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center bg-white/10 hover:bg-white/15 rounded-xl text-white transition-colors shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Real-time Stats Row */}
        <div className="flex items-center gap-3 text-[11px] font-medium text-white/60 font-mono-num">
          <span className="inline-flex items-center gap-1.5 text-[#C6F432]">
            <span className="w-1.5 h-1.5 bg-[#C6F432] rounded-full" />
            {onlineCount} online
          </span>
          <span aria-hidden="true" className="text-white/25">·</span>
          <span className="inline-flex items-center gap-1 text-white/80">
            <Users size={11} className="text-white/70" />
            {registeredCount} a'zo
          </span>
        </div>
      </div>

      <nav className="flex-grow p-3 space-y-1 overflow-y-auto no-scrollbar relative z-10">
        {menuItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            className={`w-full min-h-[44px] flex items-center gap-3.5 px-4 py-2.5 rounded-xl font-semibold transition-all text-left ${
              activeSection === item.id
                ? 'bg-[#C6F432] text-[#0B0B0C] font-bold shadow-[0_8px_24px_-6px_rgba(198,244,50,0.4)]'
                : 'text-white/70 hover:bg-white/5 hover:text-white'
            }`}
          >
            <span className="shrink-0">{item.icon}</span>
            <span className="text-sm tracking-tight truncate">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Clean Profile / Login Footer (Admin Panel button hidden) */}
      <div className="p-4 border-t border-white/10 bg-black/40 relative z-10">
        {user ? (
          <button
            type="button"
            onClick={() => onNavigate(AppSection.PROFILE)}
            className={`w-full min-h-[48px] flex items-center gap-3 p-2.5 rounded-xl border transition-all text-left ${
              activeSection === AppSection.PROFILE
                ? 'bg-[#C6F432]/15 border-[#C6F432]/60 text-white'
                : 'border-white/10 bg-white/5 hover:bg-white/10 text-white'
            }`}
          >
            <img
              src={user.avatar}
              alt={user.name}
              className="w-9 h-9 rounded-lg object-cover border border-[#C6F432]/50 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold text-white truncate">{user.name}</div>
              <div className="text-[11px] text-[#C6F432] truncate">
                {user.username ? `@${user.username}` : user.rank}
              </div>
            </div>
            <UserIcon size={16} className="text-white/60 shrink-0" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              onClose();
              onLogin();
            }}
            className="w-full min-h-[48px] flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl bg-[#C6F432] hover:bg-[#d5f75c] text-[#0B0B0C] font-bold text-sm transition-colors"
          >
            <LogIn size={17} />
            Kirish / Profil yaratish
          </button>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;

