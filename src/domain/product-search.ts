import { normalizeSearchText } from './medication-search';

// 제품명은 띄어쓰기를 다르게 적는 일이 많아 빈칸을 빼고 비교한다.
const compact = (text: string) => normalizeSearchText(text).replace(/ /gu, '');

// 한 글자로는 제품이 너무 많이 걸린다.
const MIN_PRODUCT_QUERY_LENGTH = 2;

/** 제품명 검색. 검색어로 시작하는 이름, 짧은 이름을 먼저 보인다. */
export function createProductIndex<T extends { name: string }>(products: readonly T[]) {
  const indexed = products.map(product => ({ product, key: compact(product.name) }));
  return (query: string): T[] => {
    const key = compact(query);
    if (key.length < MIN_PRODUCT_QUERY_LENGTH) return [];
    return indexed.filter(entry => entry.key.includes(key))
      .sort((a, b) => Number(b.key.startsWith(key)) - Number(a.key.startsWith(key)) || a.key.length - b.key.length)
      .map(({ product }) => product);
  };
}
