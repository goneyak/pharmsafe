import { useMemo, useState } from 'react';
import { Glasses } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ANTICHOLINERGIC_SCORE, ANTICHOLINERGIC_STUDY, AGS_ALTERNATIVES, DUR_NOTICE, KOREAN_LIST, PERMIT_CHECKED, SENIOR_CLASSES, SENIOR_DRUGS } from '../data/senior-drugs';
import { SENIOR_PRODUCT_LINES } from '../data/senior-products';
import type { LinkedProduct } from '../domain/product-lines';
import { ALL_CATEGORIES } from '../domain/route';
import { createSeniorSearch, parseSeniorProducts } from '../domain/senior-search';
import { CategoryFilter } from './CategoryFilter';
import { MedicationSearch } from './MedicationSearch';
import { ProductIngredients } from './ProductIngredients';
import { SeniorDrugCard } from './SeniorDrugCard';
import { SENIOR_NODES } from './senior-nodes';
import { SymptomMap } from './SymptomMap';

const search = createSeniorSearch(SENIOR_DRUGS, parseSeniorProducts(SENIOR_PRODUCT_LINES));

const CATEGORIES = [ALL_CATEGORIES, ...SENIOR_NODES.map(({ id }) => id)];

const SOURCES = [DUR_NOTICE, KOREAN_LIST, ANTICHOLINERGIC_SCORE, ANTICHOLINERGIC_STUDY, AGS_ALTERNATIVES];

/** 제품별 성분. 성분이 하나이고 카드도 있으면 카드만으로 충분하다. */
const toRows = (products: readonly LinkedProduct[]) => products
  .filter(({ cards, missing }) => missing.length > 0 || cards.length > 1)
  .map(({ name, cards, missing }) => ({
    key: `${name}|${cards.join()}|${missing.join()}`,
    name,
    found: SENIOR_DRUGS.filter(({ id }) => cards.includes(id)).map(drug => drug.name),
    missing,
  }));

/** 노인 화면. App.tsx 가 들어갈 때 불러온다. */
export default function SeniorPage({ category, onCategoryChange }: { category: string; onCategoryChange: (category: string) => void }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  // 주소에 없는 분류가 적혀 있으면 전체를 보여준다.
  const selectedCategory = CATEGORIES.includes(category) ? category : ALL_CATEGORIES;
  const searching = searchQuery.trim() !== '';
  const found = useMemo(() => search(searchQuery), [searchQuery]);
  const results = useMemo(
    () => found.records.filter(({ classId }) => selectedCategory === ALL_CATEGORIES || SENIOR_CLASSES[classId].name === selectedCategory),
    [found, selectedCategory],
  );

  // 다른 화면과 같이 검색 중에는 결과를 먼저, 평소에는 지도를 먼저 보여준다. key 로 순서만 바꾼다.
  const map = (
    <SymptomMap
      key="map"
      nodes={SENIOR_NODES}
      subNodes={{}}
      title="Geriatric Map"
      centerIcon={Glasses}
      tone="green"
      selectedCategory={selectedCategory}
      expandedParent={null}
      viewMode={viewMode}
      setSelectedCategory={onCategoryChange}
      setExpandedParent={() => {}}
      setViewMode={setViewMode}
    />
  );
  const filter = <CategoryFilter key="filter" selectedCategory={selectedCategory} categories={CATEGORIES} searching={searching} onCategoryChange={onCategoryChange} tone="green" />;
  const list = (
    <section key="results" className="space-y-6">
      <div className="flex items-center gap-3 px-2">
        <div className="h-0.5 flex-grow bg-slate-200 rounded-full" />
        <span className="text-xs font-bold text-slate-500">검색 결과 {results.length}건</span>
        <div className="h-0.5 flex-grow bg-slate-200 rounded-full" />
      </div>

      {/* 검색어가 바뀌면 펼친 목록을 다시 접는다. */}
      <ProductIngredients key={searchQuery} rows={toRows(found.products)} tone="green" maxMissing={6} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 items-start">
        <AnimatePresence mode="popLayout">
          {results.map(med => <SeniorDrugCard key={med.id} med={med} />)}
        </AnimatePresence>
      </div>

      {results.length === 0 && (
        <div className="py-24 text-center">
          <p className="text-xl font-black text-slate-800 tracking-tight">검색 결과가 없습니다.</p>
          <button
            onClick={() => { setSearchQuery(''); onCategoryChange(ALL_CATEGORIES); }}
            className="mt-6 px-6 py-2 bg-slate-900 text-white rounded-full text-xs font-bold uppercase tracking-widest"
          >
            검색어·분류 초기화
          </button>
        </div>
      )}
    </section>
  );

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="pt-6 space-y-8"
    >
      <div className="space-y-4">
        <MedicationSearch searchQuery={searchQuery} onSearchChange={setSearchQuery} tone="green" />
        {/* 아직 일부 계열만 있어, 검색되지 않는 약을 안전한 약으로 읽지 않게 먼저 알린다. */}
        <p className="px-6 text-sm font-medium text-slate-600 leading-relaxed break-keep">
          <b className="font-bold text-slate-800">지금은 {SENIOR_NODES.length}개 계열 {SENIOR_DRUGS.length}개 성분만 있습니다.</b> 검색되지 않아도 안전하다는 뜻이 아닙니다.
        </p>
      </div>

      {searching ? [filter, list, map] : [map, filter, list]}

      <div className="rounded-3xl border border-slate-200 bg-white px-6 py-5 space-y-2 text-xs text-slate-600 leading-relaxed break-keep">
        <p><b className="font-bold text-slate-800">등급은 식약처 DUR 노인주의와 한국형 노인 부적절 약물 목록(2018)을 근거로 약사가 정했습니다.</b></p>
        <p>
          자료: 식품의약품안전처 의약품 제품 허가정보({PERMIT_CHECKED} 조회)
          {SOURCES.map(({ label, year, url }) => (
            <span key={url}> · <a className="underline underline-offset-2 hover:text-emerald-700" href={url} target="_blank" rel="noreferrer">{label}</a> ({year})</span>
          ))}
        </p>
        <p>제품명 검색은 먹는 약, 주사, 멀미 패치만 찾습니다. 파스, 연고, 안약, 코에 뿌리는 약은 넣지 않았습니다.</p>
      </div>
    </motion.div>
  );
}
