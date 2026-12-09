import type { Medication } from '../data/medications';
import { CATEGORY_PARENTS } from '../data/categories';

// Canonical Unicode composition supports Korean input without discarding
// punctuation or dose/formulation distinctions.
function normalizeSearchText(value: string): string {
  return value.normalize('NFC').trim().replace(/\s+/gu, ' ').toLowerCase();
}

export function searchMedications(
  medications: readonly Medication[],
  query: string,
  category: string,
): Medication[] {
  const normalized = normalizeSearchText(query);
  const children = Object.prototype.hasOwnProperty.call(CATEGORY_PARENTS, category)
    ? CATEGORY_PARENTS[category]
    : undefined;
  return medications.filter((medication) => {
    const matches = normalizeSearchText(medication.name).includes(normalized)
      || normalizeSearchText(medication.brands ?? '').includes(normalized);
    return matches && (category === '전체'
      || (children ? children.includes(medication.category) : medication.category === category));
  });
}
