import { SENIOR_CLASSES, type SeniorDrug } from '../data/senior-drugs';
import { createCardSearch } from './card-search';
import { parseProductLines, validateProductLines, type LinkedProduct } from './product-lines';

const ID_PREFIX = 'sen-';

/** data/senior-products.ts 의 줄을 제품 하나씩으로 푼다. */
export const parseSeniorProducts = (lines: string) => parseProductLines(lines, ID_PREFIX);

/** 연결표의 구조를 검사한다. */
export const validateSeniorProducts = (lines: string, cardIds: ReadonlySet<string>) => validateProductLines(lines, ID_PREFIX, cardIds);

/** 노인 검색 */
export const createSeniorSearch = (records: readonly SeniorDrug[], products: readonly LinkedProduct[]) => createCardSearch(
  records,
  ({ id, name, nameEn, classId, brands, safety }) => ({ id, name: `${name} (${nameEn})`, category: SENIOR_CLASSES[classId].name, brands, safety }),
  products,
);
