import { Baby, Heart, Glasses, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { Feedback } from './Feedback';
export function LandingPage({ onSelect }: { onSelect: (mode: 'pregnancy' | 'lactation' | 'geriatric') => void }) {
  return (<motion.div
              key="landing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col items-center py-20 text-center"
            >
              <div className="mb-16">
                <h2 className="text-5xl font-black text-slate-900 mb-6 leading-tight tracking-tighter">
                  누구를 위한 <br /><span className="text-blue-600">상담인가요?</span>
                </h2>
                <p className="text-slate-500 text-xl font-medium max-w-2xl mx-auto leading-relaxed">
                  약국 상담에서 바로 찾아보는 임부·수유부·노인 의약품 안전정보입니다.
                </p>
                <ul className="mt-5 inline-block list-disc pl-5 space-y-1 text-left text-sm font-medium text-slate-500 marker:text-slate-400">
                  <li>임부: 식약처 2025 전문가용 자료</li>
                  <li>수유부: 식약처 자료, LactMed</li>
                  <li>노인: 식약처 자료, 한국형 노인 부적절 약물 목록</li>
                </ul>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 w-full max-w-5xl px-4">
                <button
                  onClick={() => onSelect('pregnancy')}
                  className="group relative bg-white p-10 md:px-5 lg:px-8 rounded-[3rem] border-2 border-transparent hover:border-blue-500 shadow-2xl shadow-blue-500/10 transition-all hover:-translate-y-2 active:scale-95 text-center flex flex-col items-center"
                >
                  <div className="w-28 h-28 bg-blue-50 rounded-full flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-blue-100 transition-all duration-500">
                    <Baby size={54} className="text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-800 mb-3">임부(Pregnancy)</h3>
                  <p className="text-slate-500 font-medium leading-relaxed">태아의 발달 단계와 <br />임부의 건강을 고려한 지침</p>
                  <div className="mt-6 flex items-center gap-1 text-blue-600 font-bold text-sm uppercase tracking-wider">
                    가이드 보기 <ChevronRight size={16} />
                  </div>
                </button>

                <button
                  onClick={() => onSelect('lactation')}
                  className="group relative bg-white p-10 md:px-5 lg:px-8 rounded-[3rem] border-2 border-transparent hover:border-pink-500 shadow-2xl shadow-pink-500/10 transition-all hover:-translate-y-2 active:scale-95 text-center flex flex-col items-center"
                >
                  <div className="w-28 h-28 bg-pink-50 rounded-full flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-pink-100 transition-all duration-500">
                    <Heart size={54} className="text-pink-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-800 mb-3">수유부(Lactation)</h3>
                  <p className="text-slate-500 font-medium leading-relaxed">모유 이행성 및 <br />영아의 안전을 고려한 지침</p>
                  <div className="mt-6 flex items-center gap-1 text-pink-600 font-bold text-sm uppercase tracking-wider">
                    가이드 보기 <ChevronRight size={16} />
                  </div>
                </button>

                <button
                  onClick={() => onSelect('geriatric')}
                  className="group relative bg-white p-10 md:px-5 lg:px-8 rounded-[3rem] border-2 border-transparent hover:border-emerald-500 shadow-2xl shadow-emerald-500/10 transition-all hover:-translate-y-2 active:scale-95 text-center flex flex-col items-center"
                >
                  <div className="w-28 h-28 bg-emerald-50 rounded-full flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-emerald-100 transition-all duration-500">
                    <Glasses size={54} className="text-emerald-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-800 mb-3">노인(Geriatric)</h3>
                  <p className="text-slate-500 font-medium leading-relaxed">노인 용량과 <br />함께 있는 병을 고려한 지침</p>
                  <div className="mt-6 flex items-center gap-1 text-emerald-700 font-bold text-sm uppercase tracking-wider">
                    가이드 보기 <ChevronRight size={16} />
                  </div>
                </button>
              </div>

              <div className="mt-16">
                <Feedback />
              </div>
            </motion.div>);
}
