import type { LactationSafety } from '../data/lactation';

const SAFETY_ORDER: Record<LactationSafety, number> = { safe: 0, caution: 1, avoid: 2, ungraded: 3 };

/** 우선 고려 → 신중 사용 → 회피 권고 → 등급 없음(수유부만) 순서로 놓는다. 등급이 같으면 원래 순서를 지킨다. */
export function sortBySafety<T>(records: readonly T[], safetyOf: (record: T) => LactationSafety): T[] {
  return [...records].sort((a, b) => SAFETY_ORDER[safetyOf(a)] - SAFETY_ORDER[safetyOf(b)]);
}
