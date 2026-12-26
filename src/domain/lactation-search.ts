import type { LactationRecord } from '../data/lactation';
import { createCardSearch } from './card-search';
import { parseProductLines, validateProductLines, type LinkedProduct } from './product-lines';

const ID_PREFIX = 'lac-';

/** data/lactation-products.ts 의 줄을 제품 하나씩으로 푼다. */
export const parseLactationProducts = (lines: string) => parseProductLines(lines, ID_PREFIX);

/** 연결표의 구조를 검사한다. */
export const validateLactationProducts = (lines: string, cardIds: ReadonlySet<string>) => validateProductLines(lines, ID_PREFIX, cardIds);

/** 수유부 검색. 화면에는 대표 상품명만 보이고, 검색은 카드에 나온 다른 제품 이름까지 본다. */
export const createLactationSearch = (records: readonly LactationRecord[], products: readonly LinkedProduct[]) => createCardSearch(
  records,
  ({ id, name, category, brands, searchProducts, safety }) => ({ id, name, category, brands: [brands, ...searchProducts].join(', '), safety }),
  products,
);
