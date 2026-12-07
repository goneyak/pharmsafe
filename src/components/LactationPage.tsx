import { Heart, SearchCode, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
export function LactationPage({ onBack }: { onBack: () => void }) {
  return (<motion.div
              key="lactation"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col items-center justify-center pt-24 pb-32 text-center"
            >
              <div className="w-24 h-24 bg-pink-100 rounded-full flex items-center justify-center mb-6">
                <Heart size={48} className="text-pink-500" />
              </div>
              <h2 className="text-3xl font-bold text-slate-800 mb-4">수유부 안전 약물 가이드</h2>
              <p className="text-lg text-slate-500 max-w-lg mb-8 leading-relaxed">
                현재 공개 버전은 수유부 상담 데이터를 최종 검증 중입니다.<br/><br/>
                근거 출처 정리와 표현 강도 검토가 끝난 뒤 정식 범위에 포함할 예정입니다.
              </p>
              <div className="inline-flex items-center gap-2 mb-10 px-5 py-2.5 bg-pink-50 text-pink-600 rounded-full text-sm font-bold uppercase tracking-widest border border-pink-100">
                <SearchCode size={18} /> Coming Soon
              </div>
              <button 
                onClick={onBack}
                className="flex items-center gap-2 px-8 py-4 bg-slate-800 text-white font-bold rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all"
              >
                <ArrowLeft size={20} /> 메인 화면으로 돌아가기
              </button>
            </motion.div>);
}
