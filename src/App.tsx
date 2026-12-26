import { sortBySafety } from './domain/safety-order';
/**
 * @license
 * SPDX-License-Identifier: MIT
 */

import { lazy, Suspense, useState, useMemo } from 'react';
import { AlertTriangle, Pill } from 'lucide-react';
import { Header } from './components/Header';
import { LandingPage } from './components/LandingPage';
import { motion, AnimatePresence } from 'motion/react';
import { MEDICATIONS } from './data/medications';
import { COLD_INGREDIENT_CARDS, COLD_PRODUCT_LINES } from './data/medication-products';
import { MedicationSearch } from './components/MedicationSearch';
import { CategoryFilter } from './components/CategoryFilter';
import { CounselingTip } from './components/CounselingTip';
import { MedicationList } from './components/MedicationList';
import { SymptomMap } from './components/SymptomMap';
import { findParent, SUB_NODES, SYMPTOM_NODES } from './components/symptom-nodes';
import { useExpandedParent, useRoute } from './components/use-route';
import { CATEGORY_LEAVES } from './data/categories';
import { createMedicationSearch, parseMedicationProducts } from './domain/medication-products';
import { ALL_CATEGORIES } from './domain/route';

// 수유부·노인 화면은 들어갈 때 불러온다. 임부만 보는 사용자는 그 자료를 받지 않는다.
const LactationPage = lazy(() => import('./components/LactationPage'));
const SeniorPage = lazy(() => import('./components/SeniorPage'));

// 카드는 우선 고려 → 신중 사용 → 회피 권고 순서로 보인다.
const SORTED_MEDICATIONS = sortBySafety(MEDICATIONS, medication => medication.pregnancySafety);
const search = createMedicationSearch(SORTED_MEDICATIONS, parseMedicationProducts(COLD_PRODUCT_LINES), COLD_INGREDIENT_CARDS);

const CATEGORIES = [...new Set([ALL_CATEGORIES, ...SYMPTOM_NODES.map(node => node.id), ...CATEGORY_LEAVES])];

export default function App() {
  const { route, navigate, goHome } = useRoute();
  const { mode } = route;
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedParent, setExpandedParent] = useExpandedParent('pregnancy', category => findParent(SUB_NODES, category));
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');

  // 주소에 없는 분류가 적혀 있으면 전체를 보여준다.
  const selectedCategory = CATEGORIES.includes(route.category) ? route.category : ALL_CATEGORIES;
  const setSelectedCategory = (category: string) => navigate({ mode, category });

  const found = useMemo(() => search(searchQuery, selectedCategory), [searchQuery, selectedCategory]);
  const searching = searchQuery.trim() !== '';

  function resetFilters() {
    setSearchQuery('');
    setSelectedCategory(ALL_CATEGORIES);
    setExpandedParent(null);
  }

  // 검색 중에는 결과를 먼저, 평소에는 증상 지도를 먼저 보여준다. key 로 순서만 바꾸고 상태는 유지한다.
  const symptomMap = <SymptomMap key="map" selectedCategory={selectedCategory} expandedParent={expandedParent} viewMode={viewMode} setSelectedCategory={setSelectedCategory} setExpandedParent={setExpandedParent} setViewMode={setViewMode} />;
  const tip = <CounselingTip key="tip" />;
  const filter = <CategoryFilter key="filter" selectedCategory={selectedCategory} categories={CATEGORIES} searching={searching} onCategoryChange={setSelectedCategory} />;
  const results = <MedicationList key="results" filteredMedications={found.records} products={found.products} searchQuery={searchQuery} selectedCategory={selectedCategory} onReset={resetFilters} />;

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-900 overflow-x-hidden">
      {/* Dynamic Header */}
      <Header mode={mode} onBack={goHome} />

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
            <LandingPage key="landing" onSelect={next => { setSearchQuery(''); setExpandedParent(null); navigate({ mode: next, category: ALL_CATEGORIES }); }} />
          ) : mode === 'lactation' ? (
            <Suspense key="lactation" fallback={null}><LactationPage category={route.category} onCategoryChange={setSelectedCategory} /></Suspense>
          ) : mode === 'geriatric' ? (
            <Suspense key="geriatric" fallback={null}><SeniorPage category={route.category} onCategoryChange={setSelectedCategory} /></Suspense>
          ) : (
            <motion.div
              key="guide"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="pt-6 space-y-8"
            >
              {/* 검색창은 항상 맨 위에 고정된 자리라, 아래 순서가 바뀌어도 입력 포커스가 유지된다. */}
              <MedicationSearch searchQuery={searchQuery} onSearchChange={setSearchQuery} />

              {searching ? [filter, results, symptomMap, tip] : [symptomMap, tip, filter, results]}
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
