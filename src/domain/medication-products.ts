import type { Medication } from '../data/medications';
import { searchMedications } from './medication-search';
import { createProductIndex } from './product-search';

/** 복합 일반약 한 제품. */
export interface MedicationProduct {
  name: string;
  ingredients: string[];
  /** 식약처가 이 제품에 표시한 DUR 임부금기 등급. 표시가 없으면 빈 문자열. */
  durGrade: '' | '1' | '2';
}

/** data/medication-products.ts 의 줄을 제품 하나씩으로 푼다. */
export function parseMedicationProducts(lines: string): MedicationProduct[] {
  return lines.split('\n').flatMap((line) => {
    const [ingredients = '', durGrade = '', names = ''] = line.split('|');
    return names.split(',').map(name => ({ name, ingredients: ingredients.split(','), durGrade: durGrade as MedicationProduct['durGrade'] }));
  });
}

/** 연결표의 구조를 검사한다. 성분과 등급이 맞는지는 검사하지 못한다. */
export function validateMedicationProducts(lines: string, ingredientCards: Readonly<Record<string, string>>, cardIds: ReadonlySet<string>): string[] {
  const errors: string[] = [];
  const keys = new Set<string>();
  const used = new Set<string>();
  for (const line of lines.split('\n')) {
    const fail = (message: string) => errors.push(`[medication product ${line.slice(0, 40)}] ${message}`);
    const parts = line.split('|');
    if (parts.length !== 3) { fail('line must have 3 parts'); continue; }
    const ingredients = parts[0].split(','), names = parts[2].split(',');
    if ([...ingredients, ...names].some(text => text === '' || text !== text.trim())) fail('blank or untrimmed value');
    if (!['', '1', '2'].includes(parts[1])) fail(`unknown DUR grade ${parts[1]}`);
    if (new Set(ingredients).size !== ingredients.length) fail('repeated ingredient');
    if (new Set(names).size !== names.length) fail('repeated product');
    const key = `${[...ingredients].sort().join()}|${parts[1]}`;
    if (keys.has(key)) fail('duplicate composition');
    keys.add(key);
    for (const ingredient of ingredients) used.add(ingredient);
  }
  for (const [ingredient, id] of Object.entries(ingredientCards)) {
    if (!cardIds.has(id)) errors.push(`[medication product ${ingredient}] unknown card ${id}`);
    if (!used.has(ingredient)) errors.push(`[medication product ${ingredient}] linked ingredient is in no product`);
  }
  return errors;
}

/**
 * 임부 검색. 카드의 이름·대표 상품명에 걸린 카드에, 제품명에 걸린 복합 일반약의 성분 카드를 더한다.
 * 성분 이름으로 찾을 때는 제품을 보지 않는다. 그 성분이 든 복합제의 다른 성분까지 따라 나오기 때문이다.
 */
export function createMedicationSearch(records: readonly Medication[], products: readonly MedicationProduct[], ingredientCards: Readonly<Record<string, string>>) {
  const ingredientNames = records.map(({ name, category }) => ({ name, category }));
  const findProducts = createProductIndex(products);

  return (query: string, category: string): { records: Medication[]; products: MedicationProduct[] } => {
    const direct = searchMedications(records, query, category);
    const byProduct = searchMedications(ingredientNames, query, '전체').length > 0 ? [] : findProducts(query);
    if (byProduct.length === 0) return { records: direct, products: [] };
    const found = new Set(direct.map(({ id }) => id));
    for (const { ingredients } of byProduct) {
      for (const ingredient of ingredients) if (Object.hasOwn(ingredientCards, ingredient)) found.add(ingredientCards[ingredient]);
    }
    return { records: searchMedications(records, '', category).filter(({ id }) => found.has(id)), products: byProduct };
  };
}
