import React from 'react';
import { Send, Instagram, Youtube, Globe, Mail, HelpCircle, ShieldCheck, ExternalLink, Copyright } from 'lucide-react';

const LOGO_URL = "https://raw.githubusercontent.com/abdurazoqov606/Hyt/main/IMG_20260201_092843.png";

const Support: React.FC = () => {
  const socialLinks = [
    { name: 'Telegram Bot', icon: <Send size={22} />, handle: '@EKO27bot', url: 'https://t.me/EKO27bot' },
    { name: 'Instagram', icon: <Instagram size={22} />, handle: '@abdurazoqov_edits', url: 'https://instagram.com/abdurazoqov_edits' },
    { name: 'YouTube', icon: <Youtube size={22} />, handle: '@abdurozoqov_edits', url: 'https://youtube.com/@abdurozoqov_edits' },
    { name: 'Veb-sayt', icon: <Globe size={22} />, handle: 'eko27mk.uz', url: 'https://eko27mk.vercel.app/' },
  ];

  return (
    <div className="max-w-7xl mx-auto pt-2 pb-16 animate-fade-in flex flex-col">
      {/* Header */}
      <div className="mb-8 sm:mb-12">
        <div className="inline-flex items-center gap-2 text-[#C6F432] text-xs font-bold uppercase tracking-widest mb-3">
          <HelpCircle size={14} /> Markaziy Yordam Bo'limi
        </div>
        <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-2">
          Bog'lanish va <span className="text-[#C6F432]">Yordam</span>
        </h2>
        <p className="text-white/60 font-medium max-w-2xl text-sm sm:text-lg">
          Bizning jamoamiz har qanday ekologik tashabbusingizni qo'llab-quvvatlashga shay.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 sm:gap-8 mb-10">
        {/* Author Contact Card */}
        <div className="lg:col-span-1 space-y-5">
          <div className="bg-[#141416] rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-white/10">
            <div className="absolute inset-0 bg-gradient-to-br from-[#C6F432]/10 to-transparent pointer-events-none" />
            <div className="relative z-10 text-center">
              <div className="relative inline-block mb-6">
                <div className="w-32 h-32 rounded-3xl border-4 border-[#C6F432] shadow-xl bg-white p-3 overflow-hidden flex items-center justify-center">
                  <img src={LOGO_URL} className="w-full h-full object-contain" alt="EKO 27 Logo" />
                </div>
                <div className="absolute -bottom-3 -right-3 bg-[#C6F432] text-[#0B0B0C] p-2.5 rounded-2xl shadow-xl border-4 border-[#141416]">
                  <ShieldCheck size={20} />
                </div>
              </div>
              <h3 className="text-2xl font-black mb-1 tracking-tight uppercase">EKO 27 Jamoasi</h3>
              <p className="text-[#C6F432] font-bold uppercase text-[11px] tracking-wider mb-6">
                Loyiha jamoasi bilan bog'laning
              </p>

              <a
                href="https://t.me/vsf911"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[48px] py-3.5 bg-[#C6F432] text-[#0B0B0C] rounded-2xl font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2.5 hover:bg-[#d5f75c] transition-all shadow-lg"
              >
                <Send size={18} /> Telegram orqali yozish
              </a>
            </div>
          </div>

          <div className="bg-[#141416] rounded-3xl p-6 shadow-lg border border-white/10 text-center">
            <div className="w-12 h-12 bg-[#C6F432]/12 border border-[#C6F432]/25 text-[#C6F432] rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Mail size={24} />
            </div>
            <h4 className="text-lg font-black text-white mb-1">E-mail Manzil</h4>
            <p className="text-white/60 font-semibold text-sm mb-3 truncate">
              usarovabdurahmon71@gmail.com
            </p>
            <a
              href="mailto:usarovabdurahmon71@gmail.com"
              className="min-h-[44px] inline-flex items-center justify-center gap-2 text-[#C6F432] font-bold uppercase text-xs tracking-wider hover:underline"
            >
              Xat yuborish <ExternalLink size={14} />
            </a>
          </div>
        </div>

        {/* Social Networks */}
        <div className="lg:col-span-2">
          <div className="bg-[#141416] rounded-3xl p-6 sm:p-8 shadow-lg border border-white/10 h-full flex flex-col">
            <h3 className="text-2xl font-black text-white tracking-tight mb-6">
              Ijtimoiy Sahifalarimiz
            </h3>
            <div className="grid sm:grid-cols-2 gap-4 flex-grow">
              {socialLinks.map((social, i) => (
                <a
                  key={i}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 p-5 bg-[#0B0B0C] rounded-2xl hover:border-[#C6F432]/50 transition-all border border-white/10 group min-h-[72px]"
                >
                  <div className="w-12 h-12 bg-[#C6F432] text-[#0B0B0C] rounded-xl flex items-center justify-center shadow-md shrink-0 group-hover:scale-105 transition-transform">
                    {social.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="font-black text-white text-base leading-tight mb-0.5 truncate group-hover:text-[#C6F432] transition-colors">
                      {social.name}
                    </div>
                    <div className="text-white/55 font-semibold text-xs truncate">
                      {social.handle}
                    </div>
                  </div>
                </a>
              ))}
            </div>

            <div className="mt-6 p-5 bg-[#0B0B0C] rounded-2xl text-white flex items-center gap-3.5 border border-white/10">
              <Copyright className="text-[#C6F432] shrink-0" size={24} />
              <div>
                <h4 className="font-black text-sm sm:text-base uppercase tracking-tight">Mualliflik Huquqi</h4>
                <p className="text-white/55 text-xs font-semibold">
                  Barcha huquqlar himoyalangan © 2026 EKO 27
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Support;
