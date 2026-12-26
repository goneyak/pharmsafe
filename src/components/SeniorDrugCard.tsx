import { forwardRef, type ReactNode } from 'react';
import { ChevronDown, Info, Pill } from 'lucide-react';
import { motion } from 'motion/react';
import { ANTICHOLINERGIC_SCORE, ANTICHOLINERGIC_STUDY, DUR_NOTICE, KOREAN_LIST, PERMIT_CHECKED, SENIOR_CLASSES, type SeniorClass, type SeniorDrug, type Source } from '../data/senior-drugs';
import type { SafetyLevel } from '../data/medications';
import { SafetyBadge } from './SafetyBadge';

/** 등급이 뜻하는 답. 카드의 결론은 이 한 줄이다. */
const ANSWER: Record<SafetyLevel, { text: string; color: string }> = {
  safe: { text: '노인에게 먼저 고려합니다.', color: 'text-emerald-700' },
  caution: { text: '아래 주의점을 확인하고 결정합니다.', color: 'text-amber-700' },
  avoid: { text: '노인에게는 피하는 것을 권합니다.', color: 'text-rose-600' },
};

const linkClass = 'underline decoration-slate-300 underline-offset-2 hover:text-emerald-700';

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 leading-relaxed">
      <span className="text-slate-500 shrink-0 max-w-[45%]">{label}</span>
      <span className="text-right text-slate-700 break-keep">{children}</span>
    </div>
  );
}

function SourceLink({ source }: { source: Source }) {
  return <><a className={linkClass} href={source.url} target="_blank" rel="noreferrer">{source.label}</a> <span className="whitespace-nowrap">({source.year})</span></>;
}

// Forward the DOM ref for AnimatePresence popLayout.
export const SeniorDrugCard = forwardRef<HTMLDivElement, { med: SeniorDrug }>(function SeniorDrugCard({ med }, ref) {
  const answer = ANSWER[med.safety];
  const group: SeniorClass = SENIOR_CLASSES[med.classId];
  const permits = med.products.map((product, i) => (
    <span key={product.itemSeq}>{i > 0 && ', '}<a className={linkClass} href={`https://nedrug.mfds.go.kr/pbp/CCBBB01/getItemDetail?itemSeq=${product.itemSeq}`} target="_blank" rel="noreferrer">{product.name}</a></span>
  ));
  return (
    <motion.div
      ref={ref}
      layout
      initial={{ opacity: 0, scale: 0.98, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-white rounded-[2rem] border border-slate-100 shadow-lg shadow-slate-200/20 overflow-hidden break-keep hover:shadow-xl hover:shadow-emerald-500/5 transition-all group"
    >
      <div className="p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[9px] font-black uppercase tracking-[0.1em] text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100 shadow-sm">{group.name}</span>
          <SafetyBadge safety={med.safety} />
        </div>

        <div>
          <h4 className="text-lg font-black text-slate-900 group-hover:text-emerald-700 transition-colors tracking-tight leading-tight">{med.name}</h4>
          <p className="text-[11px] font-black text-slate-400 uppercase tracking-wider mb-2 mt-0.5">{med.nameEn}</p>
          <div className="flex items-center gap-2">
            <div className="p-1 bg-slate-50 rounded-md"><Pill size={10} className="text-slate-400" /></div>
            <p className="text-[11px] text-slate-400 font-bold tracking-tight">대표: <span className="text-slate-600">{med.brands}</span></p>
          </div>
        </div>

        <div className="relative bg-slate-50/80 rounded-2xl p-4 border border-slate-100 flex gap-3 overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-emerald-400/20" />
          <Info className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div className="space-y-1 pr-1">
            <p className={`text-[15px] font-black leading-snug ${answer.color}`}>{answer.text}</p>
            <p className="text-[13px] font-bold text-slate-600 leading-relaxed">{med.note}</p>
          </div>
        </div>

        <div className="space-y-3 text-[12px] font-bold">
          <Row label="노인 용량">{med.dose}</Row>

          <div className="border-t border-slate-100 pt-3">
            <p className="text-[11px] text-slate-500 mb-1.5">이 병이 있으면 더 위험</p>
            <div className="flex flex-wrap gap-1.5">
              {med.contraindicated.map(name => <span key={name} className="px-2 py-1 rounded-lg border bg-slate-700 border-slate-700 text-white">{name}</span>)}
              {med.riskier.map(name => <span key={name} className="px-2 py-1 rounded-lg border bg-white border-slate-200 text-slate-700">{name}</span>)}
            </div>
            {med.contraindicated.length > 0 && (
              <p className="mt-1.5 text-[10px] text-slate-500 flex items-center gap-1.5">
                <span aria-hidden="true" className="inline-block w-2.5 h-2.5 rounded-sm bg-slate-700" />허가사항 복용 금지 (주요 항목)
              </p>
            )}
          </div>

          <div className="border-t border-slate-100 pt-3">
            <p className="text-[11px] text-slate-500 mb-1.5">대안</p>
            <div className="space-y-1.5">
              {(med.alternatives ?? group.alternatives).map(({ use, text }) => <Row key={use} label={use}>{text}</Row>)}
            </div>
          </div>

          {/* 평소에는 접어 둔다. 상담 중에는 결론, 용량, 위험한 병, 대안만 먼저 보면 된다. */}
          <details className="border-t border-slate-100 pt-3 group/fold">
            <summary className="flex items-center justify-between cursor-pointer list-none text-[11px] text-slate-500 [&::-webkit-details-marker]:hidden">
              자세히
              <ChevronDown size={14} className="transition-transform group-open/fold:rotate-180" />
            </summary>
            <div className="mt-3 space-y-3">
              <div className="space-y-1.5">
                <Row label="DUR 노인주의">{med.dur ? '해당' : '목록에 없음'}</Row>
                <Row label="한국형 목록 (2018)">{med.korean}</Row>
                {med.score && <Row label="항콜린 점수">{med.score === 3 ? '3점 (가장 높음)' : `${med.score}점`}</Row>}
              </div>
              {med.comment && <p className="text-[10px] text-slate-500 leading-relaxed">{med.comment}</p>}
              {med.score === 3 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] text-slate-500">항콜린 부담과 응급실 방문</p>
                  <p className="text-slate-700 leading-relaxed">섬망 3.0 · 요저류 2.1 · 변비 1.8 · 낙상·골절 1.5 · 어지럼 1.4</p>
                  <p className="text-[10px] text-slate-500 leading-relaxed">국내 65세 이상 46만 명, 처방약만 집계. 항콜린 점수 3점 이상과 0점을 비교한 교차비</p>
                </div>
              )}
              {/* 출처는 카드의 어느 칸을 받치는지로 나눠 적는다. */}
              <div className="border-t border-slate-100 pt-3 space-y-1 text-[10px] text-slate-500 tracking-tight leading-relaxed">
                <p className="text-[11px]">출처</p>
                <p>용량, 금지 병: {permits} 허가사항 <span className="whitespace-nowrap">({PERMIT_CHECKED})</span></p>
                <p>그 밖의 병, 위험: {med.riskierInKoreanList && <><SourceLink source={KOREAN_LIST} />, </>}허가사항</p>
                <p>대안: {group.alternativeSources.map((source, i) => <span key={source.url}>{i > 0 && ', '}<SourceLink source={source} /></span>)}</p>
                <p>DUR 노인주의: <SourceLink source={DUR_NOTICE} /></p>
                {!med.riskierInKoreanList && <p>한국형 목록: <SourceLink source={KOREAN_LIST} /></p>}
                {med.score && <p>항콜린 점수: <SourceLink source={ANTICHOLINERGIC_SCORE} /></p>}
                {med.score === 3 && <p>응급실 방문: <SourceLink source={ANTICHOLINERGIC_STUDY} /></p>}
              </div>
            </div>
          </details>
        </div>
      </div>
    </motion.div>
  );
});
