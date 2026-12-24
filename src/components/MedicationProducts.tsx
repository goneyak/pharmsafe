import { COLD_INGREDIENT_CARDS } from '../data/medication-products';
import type { MedicationProduct } from '../domain/medication-products';
import { ProductIngredients } from './ProductIngredients';

const hasCard = (ingredient: string) => Object.hasOwn(COLD_INGREDIENT_CARDS, ingredient);

export function MedicationProducts({ products }: { products: readonly MedicationProduct[] }) {
  const rows = products.map(({ name, ingredients, durGrade }) => ({
    key: `${name}|${ingredients.join()}|${durGrade}`,
    name,
    warning: durGrade && `DUR 임부금기 ${durGrade}등급`,
    found: ingredients.filter(hasCard),
    missing: ingredients.filter(ingredient => !hasCard(ingredient)),
  }));
  // 표시가 없는 제품을 안전한 약으로 읽지 않게 한다.
  const note = products.some(({ durGrade }) => durGrade === '') ? 'DUR 표시가 없어도 안전하다는 뜻은 아닙니다.' : undefined;
  return <ProductIngredients rows={rows} tone="blue" note={note} />;
}
