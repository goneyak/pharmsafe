import { useState } from 'react';

const MAX_PRODUCTS = 3;
const TONE = { blue: 'text-blue-700', pink: 'text-pink-700', green: 'text-emerald-700' };

export interface ProductRow {
  key: string;
  name: string;
  /** 제품 자체에 붙은 공식 경고. 예: DUR 임부금기 2등급 */
  warning?: string;
  /** 카드가 있는 성분 */
  found: readonly string[];
  /** 카드가 없는 성분 */
  missing: readonly string[];
}

/** 제품명으로 찾았을 때 그 제품의 성분을 보여준다. 카드가 없는 성분은 아래 카드 목록에 나오지 않으므로 따로 적는다. */
export function ProductIngredients({ rows, tone, maxMissing = Infinity, note }: { rows: readonly ProductRow[]; tone: keyof typeof TONE; maxMissing?: number; note?: string }) {
  const [expanded, setExpanded] = useState(false);
  if (rows.length === 0) return null;

  return (
    <div className="rounded-3xl border border-slate-200 bg-white px-6 py-5">
      <h3 className="text-xs font-bold text-slate-500">제품별 성분</h3>
      <ul className="mt-2 divide-y divide-slate-100">
        {(expanded ? rows : rows.slice(0, MAX_PRODUCTS)).map(({ key, name, warning, found, missing }) => (
          <li key={key} className="py-2.5 text-sm leading-relaxed break-keep md:flex md:gap-4">
            <b className="block shrink-0 font-bold text-slate-800 md:w-56">{name}</b>
            <div className="min-w-0 text-slate-600">
              {warning && <p><span className="inline-block rounded-md bg-rose-50 px-1.5 text-xs font-bold text-rose-700">{warning}</span></p>}
              {found.length > 0 && <p>{found.join(', ')}</p>}
              {missing.length > 0 && (
                <p>
                  <span className="mr-1.5 inline-block rounded-md bg-slate-100 px-1.5 text-xs font-bold text-slate-600">카드 없음</span>
                  {missing.slice(0, maxMissing).join(', ')}
                  {missing.length > maxMissing && ` 외 ${missing.length - maxMissing}개`}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
      {!expanded && rows.length > MAX_PRODUCTS && (
        <button onClick={() => setExpanded(true)} className={`mt-1 py-1.5 text-xs font-bold hover:underline underline-offset-2 ${TONE[tone]}`}>
          {rows.length - MAX_PRODUCTS}개 제품 더 보기
        </button>
      )}
      {note && <p className="mt-2 text-xs font-medium text-slate-500 break-keep">{note}</p>}
    </div>
  );
}
