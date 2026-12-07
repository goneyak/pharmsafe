import { searchMedications } from './domain/medication-search';
/**
 * @license
 * SPDX-License-Identifier: MIT
 */

import { useState, useMemo } from 'react';
import { AlertTriangle, Pill } from 'lucide-react';
import { Header } from './components/Header';
import { LandingPage } from './components/LandingPage';
import { LactationPage } from './components/LactationPage';
import { motion, AnimatePresence } from 'motion/react';
import { MEDICATIONS } from './data/medications';
import { MedicationSearch } from './components/MedicationSearch';
import { MedicationList } from './components/MedicationList';
import { SymptomMap } from './components/SymptomMap';
import { SYMPTOM_NODES } from './components/symptom-nodes';
import { CATEGORY_LEAVES } from './data/categories';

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
      <Header mode={mode} onBack={() => { setMode('landing'); setSelectedCategory('전체'); setSearchQuery(''); }} />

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
            <LandingPage key="landing" onSelect={setMode} />
          ) : mode === 'lactation' ? (
            <LactationPage key="lactation" onBack={() => setMode('landing')} />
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
