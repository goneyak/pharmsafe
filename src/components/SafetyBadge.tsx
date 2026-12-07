import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import type { SafetyLevel } from '../data/medications';

const getSafetyColor = (level: SafetyLevel) => {
    switch (level) {
      case 'safe': return 'text-emerald-600 bg-emerald-50 border-emerald-100';
      case 'caution': return 'text-amber-600 bg-amber-50 border-amber-100';
      case 'avoid': return 'text-rose-600 bg-rose-50 border-rose-100';
    }
  };

  const getSafetyIcon = (level: SafetyLevel) => {
    switch (level) {
      case 'safe': return <CheckCircle2 className="w-4 h-4" />;
      case 'caution': return <AlertTriangle className="w-4 h-4" />;
      case 'avoid': return <XCircle className="w-4 h-4" />;
    }
  };

  const getSafetyLabel = (level: SafetyLevel) => {
    switch (level) {
      case 'safe': return '우선 고려';
      case 'caution': return '신중 사용';
      case 'avoid': return '회피 권고';
    }
  };

export function SafetyBadge({ safety }: { safety: SafetyLevel }) {
  return (<div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[9px] font-black tracking-widest ${getSafetyColor(safety)} uppercase shadow-sm`}>
                                  {getSafetyIcon(safety)}
                                  {getSafetyLabel(safety)}
                                </div>);
}
