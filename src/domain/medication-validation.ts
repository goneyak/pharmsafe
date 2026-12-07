import { CATEGORY_LEAVES, CATEGORY_PARENTS } from '../data/categories';

const required = ['id', 'category', 'name', 'pregnancySafety', 'pregnancyNote'];
const optional = ['brands', 'formulation', 'doseNote', 'indication'];
const safety = new Set(['safe', 'caution', 'avoid']);
const permit = new Set(['contraindicated', 'cautious', 'noRestriction']);
const nonempty = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const object = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);

export function validateMedications(records: readonly unknown[]) {
  const errors: string[] = [], warnings: string[] = [];
  const ids = new Set<string>();
  const groups = new Map<string, Record<string, unknown>[]>();
  const reachable = new Set([...CATEGORY_LEAVES, ...Object.values(CATEGORY_PARENTS).flat()]);
  let cited = 0;
  for (const [index, record] of records.entries()) {
    if (!object(record)) { errors.push(`Record ${index}: invalid object`); continue; }
    const label = nonempty(record.id) ? record.id : `record ${index}`;
    for (const key of required) if (!nonempty(record[key])) errors.push(`[${label}] missing or invalid ${key}`);
    for (const key of optional) if (record[key] !== undefined && typeof record[key] !== 'string') errors.push(`[${label}] invalid ${key}`);
    if (nonempty(record.id)) {
      if (ids.has(record.id)) errors.push(`[${label}] duplicate id`);
      ids.add(record.id);
    }
    if (!safety.has(String(record.pregnancySafety))) errors.push(`[${label}] invalid pregnancySafety`);
    if (!reachable.has(String(record.category))) errors.push(`[${label}] unreachable category`);
    if (record.permitLabel !== undefined && !permit.has(String(record.permitLabel))) errors.push(`[${label}] invalid permitLabel`);
    if (record.lactationSafety !== undefined || record.lactationNote !== undefined) errors.push(`[${label}] unreleased lactation data`);
    if (record.source !== undefined) {
      const s = record.source;
      if (!object(s) || !nonempty(s.document) || (s.part !== undefined && !nonempty(s.part)) ||
          (s.page !== undefined && (typeof s.page !== 'number' || !Number.isInteger(s.page) || s.page <= 0))) {
        errors.push(`[${label}] invalid source`);
      } else if (s.page !== undefined) cited++;
    }
    if (nonempty(record.name)) {
      const key = record.name.trim().toLowerCase();
      groups.set(key, [...(groups.get(key) ?? []), record]);
    }
  }
  for (const [name, group] of groups) {
    for (let i = 0; i < group.length; i++) for (let j = i + 1; j < group.length; j++) {
      const a = group[i], b = group[j];
      if (a.pregnancySafety === b.pregnancySafety) continue;
      const distinguished = ['indication', 'formulation', 'doseNote'].some(k =>
        nonempty(a[k]) && nonempty(b[k]) && String(a[k]).trim().toLowerCase() !== String(b[k]).trim().toLowerCase());
      (distinguished ? warnings : errors).push(`Conflicting safety labels: ${name} (${a.id}, ${b.id})`);
    }
  }
  if (cited < records.length) warnings.push(`Source page coverage: ${cited}/${records.length}`);
  if (!records.length) errors.push('Empty medication dataset');
  return { errors, warnings, cited, total: records.length };
}
