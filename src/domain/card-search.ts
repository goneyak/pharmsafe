import type { LactationSafety } from '../data/lactation';
import { searchMedications } from './medication-search';
import type { LinkedProduct } from './product-lines';
import { createProductIndex } from './product-search';
import { sortBySafety } from './safety-order';

/** 검색에 쓰는 카드의 겉모습. brands 는 화면에 안 보이는 제품 이름까지 넣을 수 있다. */
interface CardText {
  id: string;
  name: string;
  category: string;
  brands: string;
  safety: LactationSafety;
}

/**
 * 카드 검색. 카드의 이름·대표 상품명에 걸린 카드에, 제품명에 걸린 약의 성분 카드를 더한다.
 * 성분 이름으로 찾을 때는 제품을 보지 않는다. 그 성분이 든 복합제의 다른 성분까지 따라 나오기 때문이다.
 */
export function createCardSearch<T>(records: readonly T[], describe: (record: T) => CardText, products: readonly LinkedProduct[]) {
  const cards = sortBySafety(records.map(record => ({ record, ...describe(record) })), card => card.safety);
  const ingredients = cards.map(({ name, category }) => ({ name, category, brands: '' }));
  const findProducts = createProductIndex(products);

  return (query: string): { records: T[]; products: LinkedProduct[] } => {
    const found = new Set(searchMedications(cards, query, '전체').map(({ id }) => id));
    const byProduct = searchMedications(ingredients, query, '전체').length > 0 ? [] : findProducts(query);
    for (const product of byProduct) for (const id of product.cards) found.add(id);
    return { records: cards.filter(({ id }) => found.has(id)).map(({ record }) => record), products: byProduct };
  };
}
