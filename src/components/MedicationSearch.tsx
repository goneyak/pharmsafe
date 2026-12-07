import { Info, Search } from 'lucide-react';

interface Props {
  searchQuery: string;
  selectedCategory: string;
  categories: readonly string[];
  onSearchChange: (query: string) => void;
  onCategoryChange: (category: string) => void;
}

export function MedicationSearch({ searchQuery, selectedCategory, categories, onSearchChange, onCategoryChange }: Props) {
  return (
<section className="space-y-6">
                <div className="bg-blue-50 border border-blue-100 p-6 rounded-3xl flex items-start gap-4">
                  <div className="p-2 bg-blue-600 rounded-xl text-white">
                    <Info size={20} />
                  </div>
                  <div>
                    <h4 className="font-black text-blue-900 text-lg mb-1 tracking-tight">상담 팁 (Counseling Tip)</h4>
                    <p className="text-blue-700 text-sm font-medium leading-relaxed">
                      "임신 중에는 같은 증상이라도 <b>단일성분 제품</b>을 우선 고르고, 종합감기약처럼 여러 성분이 섞인 복합제는 피하는 쪽이 안전합니다. 우선 권장되는 단일 성분을 확인하세요."
                    </p>
                  </div>
                </div>

                <div className="relative group">
                  <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={24} />
                  <input
                    type="text"
                    placeholder="성분명 또는 제품명을 입력하여 검색..."
                    className="w-full pl-16 pr-6 py-6 bg-white border border-slate-200 rounded-[2.5rem] shadow-xl shadow-slate-200/40 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-xl font-medium"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                  />
                </div>

                <div className="flex flex-wrap gap-2 items-center justify-center sm:justify-start">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => onCategoryChange(cat)}
                      className={`whitespace-nowrap px-6 py-3 rounded-full text-xs font-black uppercase tracking-wider transition-all duration-300 ${
                        selectedCategory === cat
                          ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/30 -translate-y-0.5'
                          : 'bg-white text-slate-400 border border-slate-100 hover:border-blue-100 hover:text-blue-500 shadow-sm'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </section>
  );
}
