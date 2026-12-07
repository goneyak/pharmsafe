import { searchMedications } from './domain/medication-search';
/**
 * @license
 * SPDX-License-Identifier: MIT
 */

import { useState, useMemo } from 'react';
import { AlertTriangle, Pill, ChevronRight, Stethoscope, ArrowLeft, Baby, Heart, SearchCode } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MEDICATIONS } from './data/medications';
import { MedicationSearch } from './components/MedicationSearch';
import { MedicationList } from './components/MedicationList';
import { SymptomMap } from './components/SymptomMap';
import { SYMPTOM_NODES } from './components/symptom-nodes';
import { CATEGORY_PARENTS, CATEGORY_LEAVES } from './data/categories';

type Mode = 'landing' | 'pregnancy' | 'lactation';







const CATEGORIES = ['전체', ...SYMPTOM_NODES.map(node => node.id), ...CATEGORY_LEAVES];

export default function App() {
  const [mode, setMode] = useState<Mode>('landing');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [expandedParent, setExpandedParent] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');

  const filteredMedications = useMemo(() => searchMedications(MEDICATIONS, searchQuery, selectedCategory), [searchQuery, selectedCategory]);


  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-900 overflow-x-hidden">
      {/* Dynamic Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {mode !== 'landing' && (
              <button 
                onClick={() => {
                  setMode('landing');
                  setSelectedCategory('전체');
                  setSearchQuery('');
                }}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors mr-1"
              >
                <ArrowLeft size={20} className="text-slate-600" />
              </button>
            )}
            <div className="p-2 bg-blue-600 rounded-lg shadow-lg shadow-blue-200">
              <Pill className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">
              PharmSafe <span className="text-blue-600 font-medium text-sm">
                {mode === 'pregnancy' ? '임부 가이드' : mode === 'lactation' ? '수유부 가이드' : ''}
              </span>
            </h1>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
            <span className="flex items-center gap-1.5"><Stethoscope size={14} /> 약국 상담 지침</span>
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <section className="pt-6">
          <div className="rounded-3xl border border-amber-200 bg-amber-50 px-5 py-4 text-left shadow-sm">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-xl bg-amber-100 p-2 text-amber-700">
                <AlertTriangle size={18} />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-black tracking-tight text-amber-900">
                  Professional reference only
                </p>
                <p className="text-sm font-medium leading-relaxed text-amber-800">
                  본 도구는 약사의 전문적 판단을 보조하기 위한 참고 자료입니다. 임신 주수, 수유 상태,
                  용량, 투여경로, 기저질환에 따라 판단이 달라질 수 있으며 실제 복약 및 처방 결정은
                  반드시 의료전문가 상담을 통해 이루어져야 합니다.
                </p>
              </div>
            </div>
          </div>
        </section>

        <AnimatePresence mode="wait">
          {mode === 'landing' ? (
            <motion.div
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
                  MFDS 2025 전문가용 자료를 약국 상담 흐름에 맞게 재구성한 quick-reference MVP입니다.
                  현재는 임부 상담 범위를 우선 제공하며, 수유부 데이터는 별도 검증 후 확장 중입니다.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 w-full max-w-4xl px-4">
                <button
                  onClick={() => setMode('pregnancy')}
                  className="group relative bg-white p-10 rounded-[3rem] border-2 border-transparent hover:border-blue-500 shadow-2xl shadow-blue-500/10 transition-all hover:-translate-y-2 active:scale-95 text-center flex flex-col items-center"
                >
                  <div className="w-28 h-28 bg-blue-50 rounded-full flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-blue-100 transition-all duration-500">
                    <Baby size={54} className="text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-800 mb-3">임부(Pregnancy)</h3>
                  <p className="text-slate-500 font-medium leading-relaxed">태아의 발달 단계와 <br />산모의 건강을 고려한 지침</p>
                  <div className="mt-6 flex items-center gap-1 text-blue-600 font-bold text-sm uppercase tracking-wider">
                    가이드 보기 <ChevronRight size={16} />
                  </div>
                </button>

                <button
                  onClick={() => setMode('lactation')}
                  className="group relative bg-white p-10 rounded-[3rem] border-2 border-transparent hover:border-pink-500 shadow-2xl shadow-pink-500/10 transition-all hover:-translate-y-2 active:scale-95 text-center flex flex-col items-center"
                >
                  <div className="w-28 h-28 bg-pink-50 rounded-full flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-pink-100 transition-all duration-500">
                    <Heart size={54} className="text-pink-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-800 mb-3">수유부(Lactation)</h3>
                  <p className="text-slate-500 font-medium leading-relaxed">모유 이행성 및 <br />영아의 안전을 고려한 지침</p>
                  <div className="mt-4 inline-flex items-center rounded-full border border-pink-200 bg-pink-50 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-pink-600">
                    In Progress
                  </div>
                  <div className="mt-6 flex items-center gap-1 text-pink-600 font-bold text-sm uppercase tracking-wider">
                    가이드 보기 <ChevronRight size={16} />
                  </div>
                </button>
              </div>
            </motion.div>
          ) : mode === 'lactation' ? (
            <motion.div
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
                onClick={() => setMode('landing')}
                className="flex items-center gap-2 px-8 py-4 bg-slate-800 text-white font-bold rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all"
              >
                <ArrowLeft size={20} /> 메인 화면으로 돌아가기
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="guide"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="pt-10 space-y-12"
            >
              {mode === 'pregnancy' && <SymptomMap selectedCategory={selectedCategory} expandedParent={expandedParent} viewMode={viewMode} setSelectedCategory={setSelectedCategory} setExpandedParent={setExpandedParent} setViewMode={setViewMode} />}

              <MedicationSearch searchQuery={searchQuery} selectedCategory={selectedCategory} categories={CATEGORIES} onSearchChange={setSearchQuery} onCategoryChange={setSelectedCategory} />

              <MedicationList filteredMedications={filteredMedications} selectedCategory={selectedCategory} onResetCategory={() => setSelectedCategory('전체')} />

            </motion.div>
          )}
        </AnimatePresence>

        {mode !== 'landing' && (
          <footer className="mt-32 border-t border-slate-200 pt-16 flex flex-col items-center gap-8">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-slate-900 rounded-xl">
                <Pill className="text-white w-6 h-6" />
              </div>
              <span className="text-2xl font-black tracking-tighter text-slate-900">PharmSafe</span>
            </div>
            <div className="max-w-md text-center text-xs text-slate-400 font-bold leading-relaxed uppercase tracking-[0.1em]">
              © 2026 PharmSafe Guide for Pharmacists. <br />
              Professional reference aid only. Not a substitute for clinical judgment or official drug information sources.
            </div>
          </footer>
        )}
      </main>
    </div>
  );
}
