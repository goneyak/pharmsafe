import type { Medication } from '../data/medications';
import { CATEGORY_PARENTS } from '../data/categories';
import { SEARCH_ALIASES } from '../data/search-aliases';

// Canonical Unicode composition supports Korean input without discarding
// punctuation or dose/formulation distinctions.
export function normalizeSearchText(value: string): string {
  return value.normalize('NFC').trim().replace(/\s+/gu, ' ').toLowerCase();
}

// Whole-word matching keeps related names apart: "ofloxacin" must not match
// "levofloxacin", nor "cetirizine" match "levocetirizine".
function wholeWordPattern(term: string): RegExp {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&');
  return new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'u');
}

const ALIASES = Object.entries(SEARCH_ALIASES).map(([term, aliases]) => ({
  pattern: wholeWordPattern(normalizeSearchText(term)),
  aliases: aliases.map(normalizeSearchText),
}));

// Single characters would match too many aliases to be useful.
const MIN_ALIAS_QUERY_LENGTH = 2;

export function searchMedications<T extends Pick<Medication, 'name' | 'brands' | 'category'>>(
  medications: readonly T[],
  query: string,
  category: string,
): T[] {
  const normalized = normalizeSearchText(query);
  const children = Object.prototype.hasOwnProperty.call(CATEGORY_PARENTS, category)
    ? CATEGORY_PARENTS[category]
    : undefined;
  const aliasPatterns = normalized.length < MIN_ALIAS_QUERY_LENGTH ? [] : ALIASES
    .filter(({ aliases }) => aliases.some(alias => alias.includes(normalized)))
    .map(({ pattern }) => pattern);
  return medications.filter((medication) => {
    const name = normalizeSearchText(medication.name);
    const matches = name.includes(normalized)
      || normalizeSearchText(medication.brands ?? '').includes(normalized)
      || aliasPatterns.some(pattern => pattern.test(name));
    return matches && (category === '전체'
      || (children ? children.includes(medication.category) : medication.category === category));
  });
}
