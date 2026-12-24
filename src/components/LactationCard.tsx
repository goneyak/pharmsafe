import { forwardRef } from 'react';
import { Info, Pill } from 'lucide-react';
import { motion } from 'motion/react';
import { GUIDE_SOURCE, PERMIT_CHECKED, WHO_SOURCE, type LactationRecord, type LactationSafety } from '../data/lactation';
import { SafetyBadge } from './SafetyBadge';

/** 상대 영아 용량(RID)의 일반적 우려 기준(%). 막대의 오른쪽 끝이다. */
const CONCERN_LEVEL = 10;

/** 등급이 뜻하는 답. 허가사항 문구와 달라도 카드의 결론은 이 한 줄이다. */
const ANSWER: Record<LactationSafety, { text: string; color: string }> = {
  safe: { text: '수유하면서 사용할 수 있습니다.', color: 'text-emerald-700' },
  caution: { text: '아래 주의점을 확인하고 결정합니다.', color: 'text-amber-700' },
  avoid: { text: '수유 중에는 피하는 것을 권합니다.', color: 'text-rose-600' },
  ungraded: { text: '판단할 자료가 없습니다.', color: 'text-slate-700' },
};

const linkClass = 'underline decoration-slate-300 underline-offset-2 hover:text-pink-600';

// Forward the DOM ref for AnimatePresence popLayout.
export const LactationCard = forwardRef<HTMLDivElement, { med: LactationRecord }>(function LactationCard({ med }, ref) {
  const answer = ANSWER[med.safety];
  const [, koName, enName] = med.name.match(/^([^(]+?)\s*\(([^)]+)\)$/) ?? [null, med.name, ''];

  return (
    <motion.div
      ref={ref}
      layout
      initial={{ opacity: 0, scale: 0.98, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-white rounded-[2rem] border border-slate-100 shadow-lg shadow-slate-200/20 overflow-hidden hover:shadow-xl hover:shadow-pink-500/5 transition-all group"
    >
      <div className="p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[9px] font-black uppercase tracking-[0.1em] text-pink-600 bg-pink-50 px-2 py-1 rounded-lg border border-pink-100 shadow-sm">
            {med.subCategory ?? med.category}
          </span>
          <SafetyBadge safety={med.safety} />
        </div>

        <div>
          <h4 className="text-lg font-black text-slate-900 group-hover:text-pink-600 transition-colors tracking-tight leading-tight">
            {koName}
          </h4>
          <p className="text-[11px] font-black text-slate-400 uppercase tracking-wider mb-2 mt-0.5">{enName}</p>
          <div className="flex items-center gap-2">
            <div className="p-1 bg-slate-50 rounded-md">
              <Pill size={10} className="text-slate-400" />
            </div>
            <p className="text-[11px] text-slate-400 font-bold tracking-tight">
              대표: <span className="text-slate-600">{med.brands}</span>
            </p>
          </div>
        </div>

        <div className="relative bg-slate-50/80 rounded-2xl p-4 border border-slate-100 flex gap-3 overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-pink-400/20" />
          <Info className="w-4 h-4 text-pink-500 shrink-0 mt-0.5" />
          <div className="space-y-1 pr-1">
            <p className={`text-[15px] font-black leading-snug ${answer.color}`}>{answer.text}</p>
            <p className="text-[13px] font-bold text-slate-600 leading-relaxed">{med.note}</p>
          </div>
        </div>

        <dl className="space-y-3 text-[12px] font-bold">
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-[11px] text-slate-500 shrink-0">식약처 길잡이</dt>
            <dd className={`text-right ${!med.guide ? 'text-slate-500' : med.guide.verdict === '사용 가능' ? 'text-emerald-700' : 'text-amber-700'}`}>
              {med.guide ? `${med.guide.verdict}${med.guide.note ? ` (${med.guide.note})` : ''}` : '언급 없음'}
            </dd>
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-[11px] text-slate-500">상대 영아 용량(RID)</dt>
              <dd className={med.infantDose ? 'text-slate-700' : 'text-slate-500'}>{med.infantDose?.label ?? '계산된 값 없음'}</dd>
            </div>
            {med.infantDose && (
              <>
                <div aria-hidden="true" className="relative mt-1.5 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div className="absolute inset-y-0 left-0 bg-blue-200" style={{ width: `${(med.infantDose.max / CONCERN_LEVEL) * 100}%` }} />
                  <div className="absolute inset-y-0 left-0 bg-blue-500" style={{ width: `${(med.infantDose.typical / CONCERN_LEVEL) * 100}%` }} />
                </div>
                <p className="mt-1 text-right text-[10px] text-slate-500">우려 기준 {CONCERN_LEVEL}%</p>
              </>
            )}
          </div>

          {med.alternatives && (
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-[11px] text-slate-500 shrink-0">대안</dt>
              <dd className="text-slate-700 text-right">{med.alternatives}</dd>
            </div>
          )}

          {/* 색은 등급에만 쓴다. 허가사항까지 빨간색이면 등급과 반대되는 답처럼 보인다. */}
          <div className="border-t border-slate-100 pt-3">
            <dt className="text-[11px] text-slate-500 mb-1">참고: 국내 허가사항 (등급에 반영 안 함)</dt>
            {med.permits.length === 0 && <dd className="text-slate-500">해당 없음 (의약품이 아님)</dd>}
            {med.permits.map(permit => (
              <dd key={permit.product.itemSeq} className="flex items-baseline justify-between gap-3 leading-relaxed">
                <span className="text-slate-500">{permit.scope}</span>
                <span className="shrink-0 max-w-[55%] text-right text-slate-700">{permit.text}</span>
              </dd>
            ))}
          </div>
        </dl>

        <p className="text-[10px] text-slate-500 font-bold tracking-tight leading-relaxed">
          출처:{' '}
          {med.lactMed && (
            <>
              <a className={linkClass} href={`https://www.ncbi.nlm.nih.gov/books/n/lactmed/${med.lactMed.id}/`} target="_blank" rel="noreferrer">
                LactMed {med.lactMed.id}
              </a>{' '}
              <span className="whitespace-nowrap">({med.lactMed.revised})</span>
              {(med.guide || med.permits.length > 0) && ' · '}
            </>
          )}
          {med.guide && (
            <>
              <a className={linkClass} href={GUIDE_SOURCE.url} target="_blank" rel="noreferrer">식약처 길잡이</a>{' '}
              <span className="whitespace-nowrap">({GUIDE_SOURCE.published})</span>
              {' · '}
            </>
          )}
          {med.who && (
            <>
              <a className={linkClass} href={WHO_SOURCE.url} target="_blank" rel="noreferrer">WHO 수유와 약물</a>{' '}
              <span className="whitespace-nowrap">({WHO_SOURCE.published}, {med.who.section}절 {med.who.page}쪽)</span>
              {' · '}
            </>
          )}
          {med.permits.map(({ product }, i) => (
            <span key={product.itemSeq}>
              {i > 0 && ' · '}
              <a className={linkClass} href={`https://nedrug.mfds.go.kr/pbp/CCBBB01/getItemDetail?itemSeq=${product.itemSeq}`} target="_blank" rel="noreferrer">
                {product.name}
              </a>
            </span>
          ))}
          {med.permits.length > 0 && <span className="whitespace-nowrap"> 허가사항 ({PERMIT_CHECKED})</span>}
        </p>
      </div>
    </motion.div>
  );
});
