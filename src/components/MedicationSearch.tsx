import { Search } from 'lucide-react';

/** 입력 중일 때의 색. 지도(SymptomMap)의 강조색과 맞춘다. */
const SEARCH_TONE = {
  blue: { icon: 'group-focus-within:text-blue-500', input: 'focus:ring-blue-500/10 focus:border-blue-500' },
  pink: { icon: 'group-focus-within:text-pink-500', input: 'focus:ring-pink-500/10 focus:border-pink-500' },
  green: { icon: 'group-focus-within:text-emerald-600', input: 'focus:ring-emerald-500/10 focus:border-emerald-500' },
};

interface Props {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  tone?: keyof typeof SEARCH_TONE;
}

export function MedicationSearch({ searchQuery, onSearchChange, tone = 'blue' }: Props) {
  const color = SEARCH_TONE[tone];
  return (
    <div className="relative group">
      <Search className={`absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 transition-colors ${color.icon}`} size={24} />
      <input
        type="text"
        aria-label="성분명 또는 제품명 검색"
        placeholder="성분명·제품명 검색"
        className={`w-full pl-16 pr-6 py-6 bg-white border border-slate-200 rounded-[2.5rem] shadow-xl shadow-slate-200/40 focus:outline-none focus:ring-4 transition-all text-xl font-medium ${color.input}`}
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
      />
    </div>
  );
}
