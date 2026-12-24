import type { LactationRecord } from '../data/lactation';
import { searchMedications } from './medication-search';
import { createProductIndex } from './product-search';
import { sortBySafety } from './safety-order';

/** 일반약 한 제품. cards 는 카드 id, missing 은 카드가 없는 성분의 한글 이름이다. */
export interface LactationProduct {
  name: string;
  cards: string[];
  missing: string[];
}

const split = (text: string, separator: string) => (text === '' ? [] : text.split(separator));

/** data/lactation-products.ts 의 줄을 제품 하나씩으로 푼다. */
export function parseLactationProducts(lines: string): LactationProduct[] {
  return split(lines, '\n').flatMap((line) => {
    const [cards = '', missing = '', names = ''] = line.split('|');
    const product = { cards: split(cards, '+').map(id => `lac-${id}`), missing: split(missing, ',') };
    return split(names, ',').map(name => ({ name, ...product }));
  });
}

/** 연결표의 구조를 검사한다. 성분이 맞게 이어졌는지는 검사하지 못한다. */
export function validateLactationProducts(lines: string, cardIds: ReadonlySet<string>): string[] {
  const errors: string[] = [];
  const compositions = new Set<string>();
  for (const line of lines.split('\n')) {
    const fail = (message: string) => errors.push(`[lactation product ${line.slice(0, 40)}] ${message}`);
    const parts = line.split('|');
    if (parts.length !== 3) { fail('line must have 3 parts'); continue; }
    const products = parseLactationProducts(line), [product] = products;
    if (!product) { fail('no product name'); continue; }
    for (const id of product.cards) if (!cardIds.has(id)) fail(`unknown card ${id}`);
    if ([...product.missing, ...products.map(({ name }) => name)].some(text => text === '' || text !== text.trim())) fail('blank or untrimmed value');
    if (new Set(product.cards).size !== product.cards.length || new Set(product.missing).size !== product.missing.length) fail('repeated ingredient');
    const composition = `${parts[0]}|${parts[1]}`;
    if (compositions.has(composition)) fail('duplicate composition');
    compositions.add(composition);
    // 이름이 같고 구성이 다른 제품은 실제로 있다. 한 줄 안에서만 겹치지 않으면 된다.
    if (new Set(products.map(({ name }) => name)).size !== products.length) fail('repeated product');
  }
  return errors;
}

/**
 * 수유부 검색. 카드의 이름·대표 상품명에 걸린 카드에, 제품명에 걸린 일반약의 성분 카드를 더한다.
 * 성분 이름으로 찾을 때는 제품을 보지 않는다. 그 성분이 든 복합제의 다른 성분까지 따라 나오기 때문이다.
 */
export function createLactationSearch(records: readonly LactationRecord[], products: readonly LactationProduct[]) {
  const sorted = sortBySafety(records, record => record.safety);
  const searchable = sorted.map(record => ({
    // 화면에는 대표 상품명만 보이고, 검색은 카드에 나온 다른 제품 이름까지 본다.
    name: record.name, category: record.category, brands: [record.brands, ...record.searchProducts].join(', '), id: record.id,
  }));
  const ingredients = sorted.map(({ name, category }) => ({ name, category, brands: '' }));
  const findProducts = createProductIndex(products);

  return (query: string): { records: LactationRecord[]; products: LactationProduct[] } => {
    const found = new Set(searchMedications(searchable, query, '전체').map(({ id }) => id));
    const byProduct = searchMedications(ingredients, query, '전체').length > 0 ? [] : findProducts(query);
    for (const { cards } of byProduct) for (const id of cards) found.add(id);
    return { records: sorted.filter(({ id }) => found.has(id)), products: byProduct };
  };
}
