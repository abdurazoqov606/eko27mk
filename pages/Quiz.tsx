import React, { useState } from 'react';
import { BrainCircuit, Trophy, RotateCcw, CheckCircle2, AlertCircle, ArrowRight, Star, Sparkles, BookOpen } from 'lucide-react';

const HARD_ECO_QUIZ = [
  {
    question: "Atmosferadagi metan (CH4) gazining global isishga ta'siri CO2 dan necha barobar kuchliroq?",
    options: ["2 barobar", "10 barobar", "28 barobar", "100 barobar"],
    correctAnswer: 2,
    explanation: "Metan qisqa muddatda CO2 ga qaraganda 28 barobardan 80 barobargacha ko'proq issiqlikni saqlab qoladi.",
    level: 'Qiyin'
  },
  {
    question: "Nima uchun plastik tabiatga zararli?",
    options: ["Chunki u hidsiz", "Chunki u 500 yil davomida parchalanmaydi", "Chunki u qimmat", "Chunki u suvda eriydi"],
    correctAnswer: 1,
    explanation: "Plastik mahsulotlar tabiatda juda uzoq vaqt saqlanib qoladi va zaharli mikroplastiklar hosil qiladi.",
    level: 'Asosiy'
  },
  {
    question: "1 tonna qog'oz qancha daraxtni saqlaydi?",
    options: ["1 ta", "5 ta", "17 ta", "50 ta"],
    correctAnswer: 2,
    explanation: "Qog'ozni qayta ishlash har yili millionlab daraxtlarni kesilishdan asrab qoladi.",
    level: "O'rta"
  },
  {
    question: "Okeanlarning kislotalashishi asosan qaysi gazning suvda erishi natijasida sodir bo'ladi?",
    options: ["Azot", "Kislorod", "Karbonat angidrid", "Vodorod"],
    correctAnswer: 2,
    explanation: "Okeanlar atmosferadagi CO2 ning 30% ini yutadi, bu esa suv pH darajasini pasaytiradi.",
    level: 'Ekspert'
  },
  {
    question: "Qaysi xalqaro shartnoma ozon qatlamini himoya qilishga qaratilgan?",
    options: ["Parij kelishuvi", "Kyoto protokoli", "Monreal protokoli", "Rio deklaratsiyasi"],
    correctAnswer: 2,
    explanation: "1987-yilda imzolangan Monreal protokoli CFC gazlarini taqiqlash orqali ozonni asrab qoldi.",
    level: 'Qiyin'
  }
];

const Quiz: React.FC = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showScore, setShowScore] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const handleOptionClick = (index: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(index);
    if (index === HARD_ECO_QUIZ[currentQuestion].correctAnswer) setScore(prev => prev + 1);
  };

  const nextQuestion = () => {
    setSelectedOption(null);
    if (currentQuestion + 1 < HARD_ECO_QUIZ.length) setCurrentQuestion(prev => prev + 1);
    else setShowScore(true);
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setScore(0);
    setShowScore(false);
    setSelectedOption(null);
  };

  return (
    <div className="pt-2 pb-16 animate-fade-in">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-slate-900 dark:bg-white/10 text-white rounded-xl text-[11px] font-bold uppercase tracking-wider mb-4">
            <BrainCircuit size={14} className="text-emerald-400" /> Eko-Bilimlar Sinovi
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
            Eko-Savollar <span className="text-emerald-600 dark:text-emerald-400">Akademiyasi</span>
          </h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-sm sm:text-lg mt-2">
            Bilimingizni sinang va ekologik savodxonligingizni oshiring.
          </p>
        </div>

        {showScore ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 sm:p-12 text-center shadow-xl border border-slate-200 dark:border-white/10 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-emerald-500" />
            <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-500/15 rounded-full mx-auto mb-6 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Trophy size={40} />
            </div>
            <h3 className="text-5xl sm:text-6xl font-black text-slate-900 dark:text-white mb-2 tracking-tight font-mono-num">
              {score}/{HARD_ECO_QUIZ.length}
            </h3>
            <p className="text-slate-500 dark:text-slate-400 font-bold mb-8 text-sm sm:text-base uppercase tracking-wider">
              Sizning natijangiz
            </p>
            <button
              type="button"
              onClick={resetQuiz}
              className="w-full sm:w-auto min-h-[50px] px-8 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold text-base inline-flex items-center justify-center gap-3 shadow-lg transition-all"
            >
              <RotateCcw size={18} /> Qayta urinish
            </button>
          </div>
        ) : (
          <div className="space-y-5 sm:space-y-7">
            {/* Progress Card */}
            <div className="bg-white dark:bg-slate-900 p-5 sm:p-7 rounded-3xl shadow-sm border border-slate-200 dark:border-white/10">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 rounded-xl">
                    <BookOpen size={16} />
                  </div>
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Savol: <span className="text-slate-900 dark:text-white">{currentQuestion + 1}</span> / {HARD_ECO_QUIZ.length}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Sparkles size={14} className="text-amber-500" />
                  <span className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
                    {HARD_ECO_QUIZ[currentQuestion].level}
                  </span>
                </div>
              </div>
              <div className="h-2.5 w-full bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all duration-500"
                  style={{ width: `${((currentQuestion + 1) / HARD_ECO_QUIZ.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Question Card */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-9 shadow-xl border border-slate-200 dark:border-white/10">
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mb-6 leading-snug">
                {HARD_ECO_QUIZ[currentQuestion].question}
              </h3>

              <div className="grid gap-3">
                {HARD_ECO_QUIZ[currentQuestion].options.map((option, index) => {
                  const isCorrect = index === HARD_ECO_QUIZ[currentQuestion].correctAnswer;
                  const isSelected = selectedOption === index;
                  return (
                    <button
                      type="button"
                      key={index}
                      onClick={() => handleOptionClick(index)}
                      disabled={selectedOption !== null}
                      className={`min-h-[54px] p-4 rounded-2xl text-left font-bold transition-all border-2 flex justify-between items-center gap-3 text-sm sm:text-base ${
                        isSelected
                          ? isCorrect
                            ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                            : 'bg-rose-50 dark:bg-rose-500/15 border-rose-500 text-rose-700 dark:text-rose-300'
                          : selectedOption !== null && isCorrect
                          ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 hover:border-emerald-400 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-lg flex items-center justify-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 text-xs font-black shrink-0">
                          {String.fromCharCode(65 + index)}
                        </span>
                        <span>{option}</span>
                      </span>
                      {isSelected && (
                        isCorrect ? <CheckCircle2 size={20} className="shrink-0" /> : <AlertCircle size={20} className="shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <div className="mt-6 p-5 sm:p-6 bg-slate-900 rounded-2xl border border-emerald-500/30 shadow-lg">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider mb-2">
                    <Star size={16} /> Ekspert izohi
                  </div>
                  <p className="text-slate-300 font-medium text-sm sm:text-base leading-relaxed">
                    {HARD_ECO_QUIZ[currentQuestion].explanation}
                  </p>
                  <button
                    type="button"
                    onClick={nextQuestion}
                    className="mt-5 w-full min-h-[48px] py-3.5 bg-emerald-600 text-white rounded-2xl font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 hover:bg-emerald-500 transition-all"
                  >
                    {currentQuestion + 1 < HARD_ECO_QUIZ.length ? "Keyingi savolga o'tish" : "Natijani ko'rish"} <ArrowRight size={18} />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Quiz;
