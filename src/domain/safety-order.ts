import type { SafetyLevel } from '../data/medications';

const SAFETY_ORDER: Record<SafetyLevel, number> = { safe: 0, caution: 1, avoid: 2 };

/** 우선 고려 → 신중 사용 → 회피 권고 순서로 놓는다. 등급이 같으면 원래 순서를 지킨다. */
export function sortBySafety<T>(records: readonly T[], safetyOf: (record: T) => SafetyLevel): T[] {
  return [...records].sort((a, b) => SAFETY_ORDER[safetyOf(a)] - SAFETY_ORDER[safetyOf(b)]);
}
