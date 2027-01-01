import { useContext } from 'react';
import { Info, Search } from 'lucide-react';
import { motion, AnimatePresence, PresenceContext } from 'motion/react';
import type { Medication } from '../data/medications';
import type { MedicationProduct } from '../domain/medication-products';
import { CLINICAL_GUIDES } from '../data/clinical-guides';
import { MedicationCard } from './MedicationCard';
import { MedicationProducts } from './MedicationProducts';

interface Props {
  filteredMedications: readonly Medication[];
  /** 제품명으로 걸린 복합 일반약 */
  products: readonly MedicationProduct[];
  searchQuery: string;
  selectedCategory: string;
  onReset: () => void;
}

export function MedicationList({ filteredMedications, products, searchQuery, selectedCategory, onReset }: Props) {
  // 처음 연 화면의 카드는 이미 그려져 있으므로 나타나는 효과를 건너뛴다.
  const animateFirstCards = useContext(PresenceContext)?.initial !== false;
  return (
<section className="space-y-6">
                <div className="flex items-center gap-3 px-2">
                  <div className="h-0.5 flex-grow bg-slate-200 rounded-full" />
                  <span className="text-xs font-bold text-slate-500">검색 결과 {filteredMedications.length}건</span>
                  <div className="h-0.5 flex-grow bg-slate-200 rounded-full" />
                </div>

                {/* 검색어가 바뀌면 펼친 목록을 다시 접는다. */}
                <MedicationProducts key={searchQuery} products={products} />

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {selectedCategory !== '전체' && CLINICAL_GUIDES[selectedCategory] && (
                    <motion.div 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="md:col-span-2 lg:col-span-3 xl:col-span-4 bg-slate-900 rounded-3xl p-5 mb-2 relative overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 p-4 opacity-10">
                        <Info size={80} />
                      </div>
                      <div className="flex gap-3">
                        <div className="w-1 h-auto bg-blue-500 rounded-full shrink-0" />
                        <div>
                          <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Clinical Insight (MFDS 2025)</p>
                          <p className="text-[13px] text-slate-200 font-bold leading-relaxed pr-8">
                            {CLINICAL_GUIDES[selectedCategory]}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                  <AnimatePresence mode="popLayout" initial={animateFirstCards}>
                    {filteredMedications.map(med => <MedicationCard key={med.id} med={med} />)}
                  </AnimatePresence>
                </div>

                {filteredMedications.length === 0 && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="py-32 text-center"
                  >
                    <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Search className="text-slate-300" size={32} />
                    </div>
                    <p className="text-xl font-black text-slate-800 tracking-tight">{products.length > 0 ? (selectedCategory === '전체' ? '카드가 없는 제품입니다.' : '이 분류에는 해당 성분의 카드가 없습니다.') : '검색 결과가 없습니다.'}</p>
                    {products.length === 0 && <p className="text-slate-400 font-medium mt-1">다른 키워드나 메뉴를 이용해 보세요.</p>}
                    <button 
                      onClick={onReset}
                      className="mt-6 px-6 py-2 bg-slate-900 text-white rounded-full text-xs font-bold uppercase tracking-widest"
                    >
                      검색어·분류 초기화
                    </button>
                  </motion.div>
                )}
              </section>
  );
}
