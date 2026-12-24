import { LACTATION_RECORDS } from '../data/lactation';
import type { LactationProduct } from '../domain/lactation-search';
import { ProductIngredients } from './ProductIngredients';

const CARDS = LACTATION_RECORDS.map(({ id, name }) => ({ id, label: name.replace(/ \(.*$/u, '') }));

export function LactationProducts({ products }: { products: readonly LactationProduct[] }) {
  // 성분이 하나이고 카드도 있으면 카드만으로 충분하다.
  const rows = products.filter(({ cards, missing }) => missing.length > 0 || cards.length > 1)
    .map(({ name, cards, missing }) => ({
      key: `${name}|${cards.join()}|${missing.join()}`,
      name,
      found: CARDS.filter(({ id }) => cards.includes(id)).map(({ label }) => label),
      missing,
    }));
  // 종합비타민은 성분이 스무 개를 넘기도 해 줄여 보인다.
  return <ProductIngredients rows={rows} tone="pink" maxMissing={6} />;
}
