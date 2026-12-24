/** 지도의 분류와 그 아래 세부 분류. lactation-nodes.ts 에서 만든다. */
export interface LactationTaxonomy {
  categories: readonly string[];
  subCategories: Readonly<Record<string, readonly string[]>>;
}

const SAFETY = new Set(['safe', 'caution', 'avoid', 'ungraded']);
const PERMIT_LEVEL = new Set(['prohibited', 'consult', 'allowed', 'none']);
const GUIDE_VERDICT = new Set(['사용 가능', '주의', '모유 분비 감소 가능']);
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const nonempty = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const object = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);

/** 수유부 데이터의 구조를 검사한다. 임상 내용이 맞는지는 검사하지 못한다. */
export function validateLactation(records: readonly unknown[], { categories, subCategories }: LactationTaxonomy) {
  const errors: string[] = [];
  const ids = new Set<string>(), names = new Set<string>(), used = new Set<string>();
  if (!records.length) errors.push('Empty lactation dataset');

  for (const [index, record] of records.entries()) {
    if (!object(record)) { errors.push(`Lactation record ${index}: invalid object`); continue; }
    const label = nonempty(record.id) ? record.id : `lactation record ${index}`;
    const fail = (message: string) => errors.push(`[${label}] ${message}`);

    for (const key of ['id', 'category', 'name', 'brands', 'note']) if (!nonempty(record[key])) fail(`missing or invalid ${key}`);
    if (ids.has(String(record.id))) fail('duplicate id');
    ids.add(String(record.id));
    if (names.has(String(record.name))) fail('duplicate name');
    names.add(String(record.name));
    if (nonempty(record.name) && !/^[^(]+ \([^)]+\)$/.test(record.name)) fail('name must be "한글 (English)"');
    if (!SAFETY.has(String(record.safety))) fail('invalid safety');
    if (record.alternatives !== undefined && !nonempty(record.alternatives)) fail('invalid alternatives');

    // 지도에 없는 분류의 카드는 화면에서 찾아갈 수 없다.
    const category = String(record.category), subs = subCategories[category];
    if (!categories.includes(category)) fail('unreachable category');
    if (subs ? !subs.includes(String(record.subCategory)) : record.subCategory !== undefined) fail('unreachable subCategory');
    used.add(category).add(`${category}/${String(record.subCategory)}`);

    const search = record.searchProducts;
    if (!Array.isArray(search) || !search.every(nonempty)) fail('invalid searchProducts');
    else if (new Set(search).size !== search.length) fail('duplicate searchProducts');

    const permits = record.permits;
    if (!Array.isArray(permits)) fail('invalid permits');
    else for (const permit of permits) {
      if (!object(permit) || !PERMIT_LEVEL.has(String(permit.level)) || !nonempty(permit.text) || !nonempty(permit.scope)
        || !object(permit.product) || !nonempty(permit.product.name) || !/^\d{9}$/.test(String(permit.product.itemSeq))) fail('invalid permit');
    }
    if (record.guide !== undefined && !(object(record.guide) && GUIDE_VERDICT.has(String(record.guide.verdict)))) fail('invalid guide');
    if (record.lactMed !== undefined && !(object(record.lactMed) && nonempty(record.lactMed.id) && DATE.test(String(record.lactMed.revised)))) fail('invalid lactMed');
    const hasWho = record.who !== undefined;
    if (hasWho && !(object(record.who) && nonempty(record.who.section) && Number.isInteger(record.who.page) && Number(record.who.page) > 0)) fail('invalid who');
    // WHO 자료(2002)는 오래되어 LactMed와 길잡이에 모두 없을 때만 근거로 쓴다.
    if (hasWho && (record.lactMed !== undefined || record.guide !== undefined)) fail('WHO source is only for records without LactMed or MFDS guide');
    // 등급에는 근거가 하나는 있어야 하고, 근거가 있으면 '등급 없음'으로 둘 수 없다. 허가사항은 등급에 쓰지 않으므로 세지 않는다.
    const sourced = record.lactMed !== undefined || record.guide !== undefined || hasWho;
    if (record.safety === 'ungraded' ? sourced : !sourced) fail(sourced ? 'ungraded record has a grading source' : 'no LactMed, MFDS guide or WHO source');

    const dose = record.infantDose;
    if (dose !== undefined && !(object(dose) && nonempty(dose.label) && typeof dose.typical === 'number' && typeof dose.max === 'number'
      && dose.typical >= 0 && dose.max >= dose.typical)) fail('invalid infantDose');
  }

  for (const category of records.length ? categories : []) {
    if (!used.has(category)) errors.push(`Lactation category without records: ${category}`);
    for (const sub of subCategories[category] ?? []) if (!used.has(`${category}/${sub}`)) errors.push(`Lactation subcategory without records: ${category}/${sub}`);
  }
  return { errors, total: records.length };
}
