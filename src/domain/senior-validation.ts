const SAFETY = new Set(['safe', 'caution', 'avoid']);
const TEXT_KEYS = ['id', 'classId', 'name', 'nameEn', 'brands', 'note', 'dose', 'korean'];
const nonempty = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const object = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);
const isRow = (v: unknown) => object(v) && nonempty(v.use) && nonempty(v.text);

/** 노인 데이터의 구조를 검사한다. 임상 내용이 맞는지는 검사하지 못한다. */
export function validateSenior(records: readonly unknown[], classIds: readonly string[]) {
  const errors: string[] = [];
  const ids = new Set<string>(), names = new Set<string>(), used = new Set<string>();
  if (!records.length) errors.push('Empty geriatric dataset');

  for (const [index, record] of records.entries()) {
    if (!object(record)) { errors.push(`Geriatric record ${index}: invalid object`); continue; }
    const label = nonempty(record.id) ? record.id : `geriatric record ${index}`;
    const fail = (message: string) => errors.push(`[${label}] ${message}`);

    for (const key of TEXT_KEYS) if (!nonempty(record[key])) fail(`missing or invalid ${key}`);
    if (!/^sen-/.test(String(record.id))) fail('id must start with sen-');
    if (ids.has(String(record.id))) fail('duplicate id');
    ids.add(String(record.id));
    if (names.has(String(record.name))) fail('duplicate name');
    names.add(String(record.name));
    if (!classIds.includes(String(record.classId))) fail('unknown class');
    used.add(String(record.classId));
    if (!SAFETY.has(String(record.safety))) fail('invalid safety');
    if (typeof record.dur !== 'boolean') fail('invalid dur');
    if (record.score !== undefined && record.score !== 2 && record.score !== 3) fail('invalid score');
    if (record.alternatives !== undefined && !(Array.isArray(record.alternatives) && record.alternatives.length && record.alternatives.every(isRow))) fail('invalid alternatives');

    // 같은 병이 복용 금지와 더 위험에 함께 있으면 어느 쪽인지 알 수 없다.
    const { contraindicated, riskier } = record;
    if (!Array.isArray(contraindicated) || !Array.isArray(riskier) || ![...contraindicated, ...riskier].every(nonempty)) fail('invalid conditions');
    else if (new Set([...contraindicated, ...riskier]).size !== contraindicated.length + riskier.length) fail('duplicate condition');

    // 용량과 금지 병의 근거가 허가사항이라, 제품이 없는 카드는 근거가 없는 카드다.
    const { products } = record;
    if (!Array.isArray(products) || !products.length
      || !products.every(product => object(product) && nonempty(product.name) && /^\d{9}$/.test(String(product.itemSeq)))) fail('invalid products');
  }

  for (const id of records.length ? classIds : []) if (!used.has(id)) errors.push(`Geriatric class without records: ${id}`);
  return { errors, total: records.length };
}
