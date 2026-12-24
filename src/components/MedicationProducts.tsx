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
  return <ProductIngredients rows={rows} tone="blue" />;
}
