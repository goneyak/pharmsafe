import { ArrowLeft, Pill, Stethoscope } from 'lucide-react';
import type { Mode } from '../domain/route';

/** 화면 이름과 색. 첫 화면에는 이름을 붙이지 않는다. */
const GUIDE: Record<Mode, { label: string; color: string }> = {
  landing: { label: '', color: '' },
  pregnancy: { label: '임부 가이드', color: 'text-blue-600' },
  lactation: { label: '수유부 가이드', color: 'text-pink-600' },
  geriatric: { label: '노인 가이드', color: 'text-emerald-700' },
};

export function Header({ mode, onBack }: { mode: Mode; onBack: () => void }) {
  return (<header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {mode !== 'landing' && (
              <button 
                onClick={onBack}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors mr-1"
              >
                <ArrowLeft size={20} className="text-slate-600" />
              </button>
            )}
            <div className="p-2 bg-blue-600 rounded-lg shadow-lg shadow-blue-200">
              <Pill className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">
              PharmSafe <span className={`${GUIDE[mode].color} font-medium text-sm`}>
                {GUIDE[mode].label}
              </span>
            </h1>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
            <span className="flex items-center gap-1.5"><Stethoscope size={14} /> 약국 상담 지침</span>
          </div>
        </div>
      </header>);
}
