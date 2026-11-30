import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import {
  AlertTriangle, Droplets, Wind, Factory, ArrowRight, ShieldAlert,
  X, Info, TrendingUp, MapPin, Leaf, Car, Trash2,
  CheckCircle2, ArrowLeft, Recycle, Sprout, ShoppingBag
} from 'lucide-react';

const data = [
  { year: '1960', level: 53 },
  { year: '1980', level: 36 },
  { year: '2000', level: 20 },
  { year: '2024', level: 9 },
];

interface AdviceItem {
  icon: React.ReactElement<{ size?: number }>;
  title: string;
  text: string;
}

interface ProblemAnalysis {
  id: string;
  title: string;
  shortDesc: string;
  fullAnalysis: string;
  stats: string;
  icon: React.ReactElement<{ size?: number }>;
  color: string;
  bgColor: string;
  advice: AdviceItem[];
}

const PROBLEMS_DATA: ProblemAnalysis[] = [
  {
    id: 'air',
    title: "Toshkent Havo Sifati",
    shortDesc: "PM2.5 zarralari va transport chiqindilari darajasi keskin ortishi.",
    fullAnalysis: `Toshkent shahridagi havo ifloslanishi bugungi kunda mintaqaviy darajadagi eng dolzarb muammoga aylandi. IQAir ma'lumotlariga ko'ra, Toshkent tez-tez dunyoning havosi eng iflos shaharlari reytingida TOP-10 talikka kirmoqda.

Asosiy sabablar:
1. Transport vositalari: Shaharda 800 mingdan ortiq avtomobil harakatlanadi.
2. Qurilish sur'atlari: Nazoratsiz qurilishlar va yashil hududlarning qisqarishi.
3. Issiqlik tizimi: Kuz-qish mavsumida ko'mir va mazutdan foydalanish.

PM2.5 zarralari o'ta kichik bo'lib, ular insonning o'pka va qon aylanish tizimiga chuqur kirib boradi.`,
    stats: "PM2.5 konsentratsiyasi JSST me'yoridan 15-20 baravar yuqori.",
    icon: <Wind />,
    color: "text-slate-600 dark:text-slate-300",
    bgColor: "bg-slate-100 dark:bg-white/10",
    advice: [
      { icon: <Car />, title: "Jamoat transporti", text: "Haftada kamida 2 kun shaxsiy avtomobildan voz keching yoki velosipeddan foydalanishga harakat qiling." },
      { icon: <Leaf />, title: "Yashil devor", text: "Xonadoningiz balkonida yoki hovlisida ko'proq havo tozalovchi o'simliklar yetishtirishni boshlang." },
      { icon: <CheckCircle2 />, title: "Maskadan foydalanish", text: "Havo sifati 'Qizil' darajaga chiqqanda, maxsus filtrli maskalardan foydalanish tavsiya etiladi." }
    ]
  },
  {
    id: 'water',
    title: "Suv Taqchilligi",
    shortDesc: "Markaziy Osiyoda muzliklar erishi va transchegaraviy daryolar muammosi.",
    fullAnalysis: `O'zbekiston suv taqchilligi bo'yicha global darajada "yuqori xavf" zonasida turibdi. 2030-yilga borib mamlakatimizda 7 milliard kub metr suv tanqisligi yuzaga kelishi bashorat qilinmoqda.

Tahliliy ma'lumotlar:
- Muzliklar erishi: Oxirgi 50 yilda muzliklar 30% ga qisqargan.
- Sug'orish tizimi: Suvning 90% qismi qishloq xo'jaligida isrof bilan ishlatiladi.
- Iqlim o'zgarishi: Haroratning ko'tarilishi bug'lanishni oshirmoqda.`,
    stats: "O'zbekistonning 80% suv resurslari qo'shni davlatlarda shakllanadi.",
    icon: <Droplets />,
    color: "text-blue-600 dark:text-blue-400",
    bgColor: "bg-blue-50 dark:bg-blue-500/15",
    advice: [
      { icon: <Droplets />, title: "Tejamkor kranlar", text: "Aeratorli kranlardan foydalaning, bu suv sarfini 50% gacha kamaytirishga yordam beradi." },
      { icon: <Sprout />, title: "Aqlli sug'orish", text: "Hovli uyingizda tomchilatib sug'orish tizimini o'rnating, suv isrofini to'xtating." },
      { icon: <CheckCircle2 />, title: "Odatni o'zgartirish", text: "Tish yuvayotganda suvni ochiq qoldirmang — bu har safar 6-10 litr suvni tejaydi." }
    ]
  },
  {
    id: 'waste',
    title: "Chiqindi Inqirozi",
    shortDesc: "Plastik chiqindilar va qayta ishlash tizimining past samaradorligi.",
    fullAnalysis: `O'zbekistonda yiliga 7 million tonnadan ortiq maishiy chiqindi hosil bo'ladi. Ularning faqatgina 15-20% qismi qayta ishlanadi.

Muammoning ko'lami:
1. Plastik ifloslanish: Plastik parchalanishi uchun 500 yil talab etiladi.
2. Saralash madaniyati: Aholi orasida saralash tizimi hali shakllanmagan.
3. Metan gazi: Poligonlardagi organik chiqindilar global isishni kuchaytiradi.`,
    stats: "Har kuni Toshkent shahrining o'zida 2000 tonnadan ortiq chiqindi yig'iladi.",
    icon: <Factory />,
    color: "text-rose-600 dark:text-rose-400",
    bgColor: "bg-rose-50 dark:bg-rose-500/15",
    advice: [
      { icon: <Recycle />, title: "3R Tamoyili", text: "Reduce (kamaytirish), Reuse (qayta ishlatish), Recycle (qayta ishlash) qoidasiga amal qiling." },
      { icon: <Trash2 />, title: "Saralash", text: "Chiqindilarni hech bo'lmaganda plastik, qog'oz va organik turlarga ajratib tashlashni odat qiling." },
      { icon: <ShoppingBag />, title: "Eko-sumka", text: "Polietilen paketlardan butunlay voz keching va matoli sumkalardan foydalaning." }
    ]
  }
];

const Problems: React.FC = () => {
  const [selectedProblem, setSelectedProblem] = useState<ProblemAnalysis | null>(null);
  const [showAdvice, setShowAdvice] = useState(false);

  const handleOpenModal = (problem: ProblemAnalysis) => {
    setSelectedProblem(problem);
    setShowAdvice(false);
  };

  const handleCloseModal = () => {
    setSelectedProblem(null);
    setShowAdvice(false);
  };

  return (
    <div className="pt-2 pb-16 animate-fade-in">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-rose-100 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 rounded-xl text-[11px] font-bold uppercase tracking-wider mb-4">
            <ShieldAlert size={14} /> Global va Mintaqaviy xavflar
          </div>
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-slate-900 dark:text-white mb-4 tracking-tight leading-tight">
            Vaziyat <span className="text-rose-600 dark:text-rose-400">Tahlili</span>
          </h2>
          <p className="text-sm sm:text-lg text-slate-600 dark:text-slate-400 font-medium max-w-3xl leading-relaxed">
            Bizning atrofimizdagi ekologik holat qanday? Ushbu bo'limda eng og'riqli nuqtalar bo'yicha ilmiy tahlillarni o'rganasiz.
          </p>
        </div>

        {/* Orol Dengizi Tahlili Section */}
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 mb-12 sm:mb-16 items-center">
          <div className="space-y-5 sm:space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-rose-100 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 rounded-xl text-[11px] font-bold uppercase tracking-wider">
              <AlertTriangle size={14} /> Asosiy fojia: Orol dengizi
            </div>
            <h3 className="text-2xl sm:text-4xl md:text-5xl font-black text-slate-900 dark:text-white leading-tight tracking-tight">
              Dengizning o'lik sahroga aylanishi
            </h3>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium text-sm sm:text-base">
              Orol fojiasi insoniyat tarixidagi eng yirik ekologik halokatdir. Bir paytlar dunyodagi to'rtinchi yirik ko'l bo'lgan Orol bugun 90% suvidan ayrildi.
            </p>
            <div className="bg-white dark:bg-slate-900 p-5 sm:p-7 rounded-3xl border border-rose-200 dark:border-rose-500/25 shadow-lg">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-rose-50 dark:bg-rose-500/15 rounded-xl flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
                  <Info size={20} />
                </div>
                <h4 className="font-black text-slate-900 dark:text-white text-base sm:text-lg tracking-tight">Oqibatlar tahlili</h4>
              </div>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-rose-500 rounded-full mt-2 shrink-0" />
                  <p className="text-slate-600 dark:text-slate-300 font-medium text-sm">Har yili Orol tubidan 75 million tonna zaharli tuz va chang atmosferaga ko'tariladi.</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-rose-500 rounded-full mt-2 shrink-0" />
                  <p className="text-slate-600 dark:text-slate-300 font-medium text-sm">Iqlim kontinentallashib bormoqda: yoz yanada issiq, qish yanada sovuq.</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-rose-500 rounded-full mt-2 shrink-0" />
                  <p className="text-slate-600 dark:text-slate-300 font-medium text-sm">Hududda yashovchi aholi orasida nafas yo'llari va onkologik kasalliklar ko'paygan.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 sm:p-8 rounded-3xl border border-slate-200 dark:border-white/10 shadow-xl relative">
            <div className="flex items-center justify-between gap-2 mb-6 flex-wrap">
              <h4 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
                Suv sathining kamayishi (mlrd m³)
              </h4>
              <span className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-bold text-xs uppercase tracking-wider">
                <TrendingUp size={14} /> Inqiroz dinamikasi
              </span>
            </div>
            <div className="h-[240px] sm:h-[340px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" opacity={0.35} />
                  <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontWeight: 700, fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontWeight: 700, fontSize: 12 }} width={32} />
                  <Tooltip
                    cursor={{ fill: 'rgba(148,163,184,0.1)' }}
                    contentStyle={{
                      borderRadius: '16px',
                      border: '1px solid rgba(148,163,184,0.2)',
                      backgroundColor: '#0f172a',
                      color: '#fff',
                      padding: '10px 14px',
                    }}
                  />
                  <Bar dataKey="level" fill="#0ea5e9" radius={[12, 12, 0, 0]} barSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-5 text-[11px] text-slate-400 text-center font-bold uppercase tracking-wider">
              Manba: O'zgidromet va Xalqaro monitoring markazi
            </p>
          </div>
        </div>

        {/* Boshqa Muammolar Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-7">
          {PROBLEMS_DATA.map((problem) => (
            <div
              key={problem.id}
              className="p-6 sm:p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-white/10 shadow-sm hover:shadow-xl transition-all group flex flex-col"
            >
              <div className={`w-14 h-14 ${problem.bgColor} rounded-2xl flex items-center justify-center mb-6 ${problem.color} shadow-sm`}>
                {React.cloneElement(problem.icon, { size: 28 })}
              </div>
              <h4 className="text-xl font-black text-slate-900 dark:text-white mb-2.5 tracking-tight">{problem.title}</h4>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-6 font-medium">{problem.shortDesc}</p>
              <button
                type="button"
                onClick={() => handleOpenModal(problem)}
                className={`mt-auto min-h-[44px] ${problem.color} font-bold uppercase text-xs tracking-wider flex items-center gap-2.5 group-hover:gap-4 transition-all`}
              >
                Vaziyat tahlili <ArrowRight size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Batafsil Tahlil va Maslahat Modali */}
      {selectedProblem && (
        <div className="fixed inset-0 z-[150] flex items-end sm:items-center justify-center sm:p-6">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={handleCloseModal} />
          <div className="relative bg-white dark:bg-slate-900 w-full max-w-3xl max-h-[92svh] overflow-y-auto no-scrollbar rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-white/10">
            <button
              type="button"
              onClick={handleCloseModal}
              aria-label="Yopish"
              className="absolute top-4 right-4 z-50 min-w-[44px] min-h-[44px] flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-200 rounded-full hover:bg-rose-500 hover:text-white transition-all shadow-md"
            >
              <X size={20} />
            </button>

            <div className="p-6 sm:p-10">
              <div className={`w-16 h-16 ${selectedProblem.bgColor} ${selectedProblem.color} rounded-2xl flex items-center justify-center mb-6`}>
                {React.cloneElement(selectedProblem.icon, { size: 32 })}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <div className="px-3.5 py-1.5 bg-slate-900 dark:bg-white/10 text-white rounded-lg font-bold text-[11px] uppercase tracking-wider">
                  {showAdvice ? 'Eko-maslahatlar' : 'Ekspert tahlili'}
                </div>
                {!showAdvice && (
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-semibold text-xs">
                    <MapPin size={14} /> Mintaqaviy vaziyat
                  </div>
                )}
              </div>

              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white mb-6 tracking-tight leading-tight">
                {selectedProblem.title}
              </h2>

              {!showAdvice ? (
                <div>
                  <div className="bg-rose-50 dark:bg-rose-500/10 p-4 sm:p-6 rounded-2xl mb-6 border border-rose-200 dark:border-rose-500/20 flex items-start sm:items-center gap-3.5">
                    <AlertTriangle className="text-rose-600 dark:text-rose-400 shrink-0 mt-0.5 sm:mt-0" size={24} />
                    <p className="text-rose-900 dark:text-rose-200 font-bold text-sm sm:text-base">{selectedProblem.stats}</p>
                  </div>

                  <div className="text-slate-600 dark:text-slate-300 font-medium text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
                    {selectedProblem.fullAnalysis}
                  </div>

                  <div className="mt-8 pt-6 border-t border-slate-200 dark:border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Harakatga tushing</p>
                      <p className="text-slate-900 dark:text-white font-black text-lg">Siz nima qila olasiz?</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAdvice(true)}
                      className="w-full sm:w-auto min-h-[48px] px-6 py-3.5 bg-emerald-600 text-white rounded-2xl font-bold text-xs uppercase tracking-wider shadow-lg hover:bg-emerald-500 transition-all flex items-center justify-center gap-2.5"
                    >
                      Eko-maslahatlarni ko'rish <ArrowRight size={18} />
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="grid gap-4 mb-6">
                    {selectedProblem.advice.map((item, idx) => (
                      <div key={idx} className="p-5 bg-slate-50 dark:bg-white/5 rounded-2xl border border-slate-200 dark:border-white/10 flex items-start gap-4">
                        <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center shrink-0">
                          {React.cloneElement(item.icon, { size: 22 })}
                        </div>
                        <div>
                          <h4 className="text-base sm:text-lg font-black text-slate-900 dark:text-white mb-1">{item.title}</h4>
                          <p className="text-slate-600 dark:text-slate-300 text-sm font-medium leading-relaxed">{item.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowAdvice(false)}
                    className="w-full sm:w-auto min-h-[48px] px-6 py-3.5 bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white rounded-2xl font-bold text-xs uppercase tracking-wider hover:bg-slate-200 dark:hover:bg-white/15 transition-all flex items-center justify-center gap-2.5"
                  >
                    <ArrowLeft size={18} /> Tahlilga qaytish
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Problems;
