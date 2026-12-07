import type { Medication } from '../data/medications';
import { CATEGORY_PARENTS } from '../data/categories';

export function searchMedications(
  medications: readonly Medication[],
  query: string,
  category: string,
): Medication[] {
  const normalized = query.toLowerCase();
  const children = Object.prototype.hasOwnProperty.call(CATEGORY_PARENTS, category)
    ? CATEGORY_PARENTS[category]
    : undefined;
  return medications.filter((medication) => {
    const matches = medication.name.toLowerCase().includes(normalized)
      || (medication.brands ?? '').toLowerCase().includes(normalized);
    return matches && (category === '전체'
      || (children ? children.includes(medication.category) : medication.category === category));
  });
}
