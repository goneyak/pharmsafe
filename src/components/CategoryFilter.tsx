import { useState } from 'react';
import { ChevronDown, X } from 'lucide-react';

interface Props {
  selectedCategory: string;
  categories: readonly string[];
  /** 검색 중에는 버튼 목록을 접어 결과가 검색창 바로 아래에 오게 한다. */
  searching: boolean;
  onCategoryChange: (category: string) => void;
}

export function CategoryFilter({ selectedCategory, categories, searching, onCategoryChange }: Props) {
  const [expanded, setExpanded] = useState(false);
  // 검색하지 않을 때는 항상 펼친다. 검색 중에는 사용자가 펼쳤을 때만 보인다.
  const showAll = !searching || expanded;

  return (
    <div className="space-y-4">
      {searching && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-600 hover:border-blue-200 hover:text-blue-600 transition-colors"
          >
            분류로 좁히기
            <ChevronDown size={14} className={`transition-transform ${expanded ? 'rotate-180' : ''}`} />
          </button>
          {/* 고른 분류가 가려지면 결과가 적은 이유를 알 수 없으므로 접어도 표시한다. */}
          {selectedCategory !== '전체' && (
            <button
              onClick={() => onCategoryChange('전체')}
              aria-label={`${selectedCategory} 분류 해제`}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-blue-600 text-white text-xs font-bold"
            >
              {selectedCategory}
              <X size={14} />
            </button>
          )}
        </div>
      )}

      {showAll && (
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
      )}
    </div>
  );
}
