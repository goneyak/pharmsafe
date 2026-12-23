import { Info } from 'lucide-react';

export function CounselingTip() {
  return (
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
  );
}
