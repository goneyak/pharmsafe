import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COLD_INGREDIENT_CARDS, COLD_PRODUCT_LINES } from '../src/data/medication-products';
import { MEDICATIONS, type Medication } from '../src/data/medications';
import { createMedicationSearch, parseMedicationProducts, validateMedicationProducts } from '../src/domain/medication-products';
import { searchMedications } from '../src/domain/medication-search';

const card = (id: string, name: string, category: string, brands?: string): Medication => ({ id, name, category, brands, pregnancySafety: 'caution', pregnancyNote: 'Synthetic test fixture' });
const records = [card('a', '가나 (Alpha)', '감기', '해열정'), card('b', '다라 (Beta)', '비염'), card('c', '마바 (Gamma)', '감기')];
const LINES = '가나,다라|2|감기싹 정,감기싹플러스\n가나,없는성분||해열정콜드\n없는성분|1|자연환';
const cards = { 가나: 'a', 다라: 'b' };
const search = createMedicationSearch(records, parseMedicationProducts(LINES), cards);
const ids = (query: string, category = '전체') => search(query, category).records.map(({ id }) => id);
const names = (query: string, category = '전체') => search(query, category).products.map(({ name }) => name);

test('a product name returns the cards of its ingredients and the product itself', () => {
  assert.deepEqual(ids('감기싹정'), ['a', 'b']);
  assert.deepEqual(search('감기싹정', '전체').products, [{ name: '감기싹 정', ingredients: ['가나', '다라'], durGrade: '2' }]);
});

test('a brand on a card is still found, together with products of the same brand', () => {
  assert.deepEqual(ids('해열정'), ['a']);
  assert.deepEqual(names('해열정'), ['해열정콜드']);
});

test('ingredient names, single characters and empty queries do not pull in products', () => {
  for (const query of ['가나', 'alpha', '감', '']) assert.deepEqual(names(query), []);
  assert.deepEqual(ids(''), ['a', 'b', 'c']);
});

test('a product without any card is still listed, and the category narrows only the cards', () => {
  assert.deepEqual([ids('자연환'), names('자연환')], [[], ['자연환']]);
  assert.deepEqual([ids('감기싹정', '비염'), names('감기싹정', '비염')], [['b'], ['감기싹 정']]);
});

test('validation reports broken lines', () => {
  const check = (lines: string, links: Record<string, string> = {}) => validateMedicationProducts(lines, links, new Set(['a']));
  assert.deepEqual(check('가나|2|감기싹', { 가나: 'a' }), []);
  for (const [lines, links] of [['가나|감기싹'], ['가나|3|감기싹'], ['가나,||감기싹'], ['가나,가나||감기싹'], ['가나||감기싹,감기싹'], ['가나,다라||A\n다라,가나||B'], ['가나||감기싹', { 가나: 'x' }], ['가나||감기싹', { 다라: 'a' }]] as [string, Record<string, string>?][]) {
    assert.equal(check(lines, links).length, 1, lines);
  }
});

test('ingredients that only look alike are not linked to a card', () => {
  for (const ingredient of ['에페드린', '클로페라스틴', '덱스클로르페니라민', '페니라민', '브롬페니라민']) {
    assert.ok(COLD_PRODUCT_LINES.includes(ingredient), ingredient);
    assert.ok(!Object.hasOwn(COLD_INGREDIENT_CARDS, ingredient), ingredient);
  }
  assert.notEqual(COLD_INGREDIENT_CARDS['메틸에페드린'], COLD_INGREDIENT_CARDS['슈도에페드린']);
});

test('every linked ingredient is named on its card', () => {
  const names: Record<string, string> = { 페닐레프린: '페닐에프린', 독시라민: '독실아민' };
  for (const [ingredient, id] of Object.entries(COLD_INGREDIENT_CARDS)) {
    const linked = MEDICATIONS.find(medication => medication.id === id);
    assert.ok(linked?.name.includes(names[ingredient] ?? ingredient), `${ingredient} → ${linked?.name}`);
  }
});

test('searches that already returned cards keep all of them', () => {
  const real = createMedicationSearch(MEDICATIONS, parseMedicationProducts(COLD_PRODUCT_LINES), COLD_INGREDIENT_CARDS);
  for (const query of ['타이레놀', '지르텍', 'NSAID', '철분', '아세트아미노펜', '콜대원', '코푸', '']) {
    const now = new Set(real(query, '전체').records.map(({ id }) => id));
    for (const { id } of searchMedications(MEDICATIONS, query, '전체')) assert.ok(now.has(id), `${query} ${id}`);
  }
});
