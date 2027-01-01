import { useContext, useMemo, useState } from 'react';
import { Heart } from 'lucide-react';
import { motion, AnimatePresence, PresenceContext } from 'motion/react';
import { LACTATION_RECORDS } from '../data/lactation';
import { LACTATION_PRODUCT_LINES } from '../data/lactation-products';
import { ALL_CATEGORIES } from '../domain/route';
import { createLactationSearch, parseLactationProducts } from '../domain/lactation-search';
import { CategoryFilter } from './CategoryFilter';
import { LactationCard } from './LactationCard';
import { LactationProducts } from './LactationProducts';
import { LACTATION_NODES, LACTATION_SUB_NODES } from './lactation-nodes';
import { MedicationSearch } from './MedicationSearch';
import { SymptomMap } from './SymptomMap';
import { findParent } from './symptom-nodes';
import { useExpandedParent } from './use-route';

const search = createLactationSearch(LACTATION_RECORDS, parseLactationProducts(LACTATION_PRODUCT_LINES));

const parentOf = (category: string) => findParent(LACTATION_SUB_NODES, category);

/** 수유부 화면. App.tsx 가 들어갈 때 불러온다. */
export default function LactationPage({ category, onCategoryChange }: { category: string; onCategoryChange: (category: string) => void }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedParent, setExpandedParent] = useExpandedParent('lactation', parentOf);
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  // 처음 연 화면의 카드는 이미 그려져 있으므로 나타나는 효과를 건너뛴다.
  const animateFirstCards = useContext(PresenceContext)?.initial !== false;
  // 주소에 없는 분류가 적혀 있으면 전체를 보여준다.
  const isKnown = LACTATION_NODES.some(({ id }) => id === category) || parentOf(category) !== null;
  const selectedCategory = isKnown ? category : ALL_CATEGORIES;
  const searching = searchQuery.trim() !== '';
  const found = useMemo(() => search(searchQuery), [searchQuery]);
  const results = useMemo(
    () => found.records.filter(record => selectedCategory === ALL_CATEGORIES || record.category === selectedCategory || record.subCategory === selectedCategory),
    [found, selectedCategory],
  );

  // 세부 분류 버튼은 고른 분류의 것만 그 옆에 보인다.
  const openParent = parentOf(selectedCategory);
  const categories = [ALL_CATEGORIES, ...LACTATION_NODES.flatMap(({ id }) => [id, ...(id === openParent ? LACTATION_SUB_NODES[id].map(sub => sub.id) : [])])];

  /** 아래 버튼으로 고르면 지도도 같은 분류를 펼친다. */
  function changeCategory(next: string) {
    onCategoryChange(next);
    setExpandedParent(parentOf(next));
  }

  // 임부 화면과 같이 검색 중에는 결과를 먼저, 평소에는 지도를 먼저 보여준다. key 로 순서만 바꾼다.
  const map = (
    <SymptomMap
      key="map"
      nodes={LACTATION_NODES}
      subNodes={LACTATION_SUB_NODES}
      title="Lactation Map"
      centerIcon={Heart}
      tone="pink"
      selectedCategory={selectedCategory}
      expandedParent={expandedParent}
      viewMode={viewMode}
      setSelectedCategory={onCategoryChange}
      setExpandedParent={setExpandedParent}
      setViewMode={setViewMode}
    />
  );
  const filter = <CategoryFilter key="filter" selectedCategory={selectedCategory} categories={categories} searching={searching} onCategoryChange={changeCategory} tone="pink" />;
  const list = (
    <section key="results" className="space-y-6">
      <div className="flex items-center gap-3 px-2">
        <div className="h-0.5 flex-grow bg-slate-200 rounded-full" />
        <span className="text-xs font-bold text-slate-500">검색 결과 {results.length}건</span>
        <div className="h-0.5 flex-grow bg-slate-200 rounded-full" />
      </div>

      {/* 검색어가 바뀌면 펼친 목록을 다시 접는다. */}
      <LactationProducts key={searchQuery} products={found.products} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 items-start">
        <AnimatePresence mode="popLayout" initial={animateFirstCards}>
          {results.map(med => <LactationCard key={med.id} med={med} />)}
        </AnimatePresence>
      </div>

      {results.length === 0 && (
        <div className="py-24 text-center">
          <p className="text-xl font-black text-slate-800 tracking-tight">{found.products.length > 0 && found.records.length === 0 ? '카드가 없는 제품입니다.' : '검색 결과가 없습니다.'}</p>
          <button
            onClick={() => { setSearchQuery(''); changeCategory(ALL_CATEGORIES); }}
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
        <MedicationSearch searchQuery={searchQuery} onSearchChange={setSearchQuery} tone="pink" />
        {/* 우선 고려 카드에도 허가사항은 금지로 나오는 경우가 많아, 둘의 기준이 다르다는 것을 먼저 알린다. */}
        <p className="px-6 text-sm font-medium text-slate-600 leading-relaxed">
          <b className="font-bold text-slate-800">등급은 식약처 자료(DUR 수유부주의, 길잡이)와 LactMed 기준입니다.</b> 모두 없는 성분만 WHO 자료(2002년)로 판단합니다. 국내 허가사항은 등급에 반영하지 않고 카드에 따로 표시합니다.
        </p>
      </div>

      {searching ? [filter, list, map] : [map, filter, list]}

      {/* LactMed 이용 조건: 출처 문구, 최신이 아닐 수 있다는 안내, 번역 오류 면책을 눈에 띄게 적어야 한다. 지우지 않는다. */}
      <div className="rounded-3xl border border-slate-200 bg-white px-6 py-5 space-y-2 text-xs text-slate-600 leading-relaxed">
        <p>
          <b className="font-bold text-slate-800">LactMed®: Courtesy of the U.S. National Library of Medicine.</b>{' '}
          영어 원문을 한국어로 옮겨 요약한 것으로, 최신 원문과 다를 수 있습니다. 번역 오류에 대해 미국 국립의학도서관(NLM)과 LactMed 저자·검토자는 책임지지 않으며, 이 앱을 보증하지 않습니다. LactMed는 미국 보건복지부의 등록상표입니다.
        </p>
        <p>
          그 밖의 자료: 식품의약품안전처 의약품 제품 허가정보 · 식품의약품안전처·한국의약품안전관리원 「수유부 의약품 안전사용 길잡이」 · 의약품안전나라 DUR 수유부주의 목록(2026-12-24 조회) · WHO 「Breastfeeding and maternal medication」(2002) · 2025 한국인 영양소 섭취기준 · 우려 기준 10%:{' '}
          <a className="underline underline-offset-2 hover:text-pink-600" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4657301/" target="_blank" rel="noreferrer">
            Aust Prescr 2015;38:156-159
          </a>
        </p>
      </div>
    </motion.div>
  );
}
