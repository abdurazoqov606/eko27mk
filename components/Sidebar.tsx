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
    <aside className="w-[280px] max-w-[85vw] h-full bg-slate-950 text-white flex flex-col shrink-0 border-r border-slate-800 shadow-2xl relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.04] pointer-events-none">
        <Globe size={380} strokeWidth={0.5} className="text-emerald-500" />
      </div>

      <div className="absolute inset-0 bg-gradient-to-b from-slate-900/80 via-transparent to-slate-950 pointer-events-none z-0" />

      <div className="px-5 pt-5 pb-4 flex flex-col gap-3.5 relative z-10 border-b border-white/5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 bg-white rounded-xl flex items-center justify-center shadow-lg border-2 border-emerald-600 overflow-hidden shrink-0">
              <img src={LOGO_URL} className="w-full h-full object-cover" alt="EKO 27" />
            </div>
            <button
              type="button"
              onClick={() => onNavigate(AppSection.ADMIN_PANEL)}
              className="text-left focus:outline-none py-1.5"
            >
              <span className="font-display text-xl font-black tracking-tight uppercase leading-none block text-white">
                EKO <span className="text-emerald-500">27</span>
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Menyuni yopish"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center bg-white/10 hover:bg-white/15 rounded-xl text-slate-200 transition-colors shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Real-time Stats Row */}
        <div className="flex items-center gap-3 text-[11px] font-medium text-slate-400 font-mono-num">
          <span className="inline-flex items-center gap-1.5 text-emerald-400">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
            {onlineCount} online
          </span>
          <span aria-hidden="true" className="text-slate-700">·</span>
          <span className="inline-flex items-center gap-1 text-slate-300">
            <Users size={11} className="text-blue-400" />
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
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <span className="shrink-0">{item.icon}</span>
            <span className="text-sm tracking-tight truncate">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Clean Profile / Login Footer (Admin Panel button hidden) */}
      <div className="p-4 border-t border-slate-800/80 bg-black/30 relative z-10">
        {user ? (
          <button
            type="button"
            onClick={() => onNavigate(AppSection.PROFILE)}
            className={`w-full min-h-[48px] flex items-center gap-3 p-2.5 rounded-xl border transition-all text-left ${
              activeSection === AppSection.PROFILE
                ? 'bg-emerald-600/20 border-emerald-500/50 text-white'
                : 'border-white/10 bg-white/5 hover:bg-white/10 text-slate-200'
            }`}
          >
            <img
              src={user.avatar}
              alt={user.name}
              className="w-9 h-9 rounded-lg object-cover border border-emerald-500/40 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold text-white truncate">{user.name}</div>
              <div className="text-[11px] text-emerald-400 truncate">
                {user.username ? `@${user.username}` : user.rank}
              </div>
            </div>
            <UserIcon size={16} className="text-slate-400 shrink-0" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              onClose();
              onLogin();
            }}
            className="w-full min-h-[48px] flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-colors"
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

