import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LACTATION_RECORDS, type LactationRecord } from '../src/data/lactation';
import { LACTATION_PRODUCT_LINES } from '../src/data/lactation-products';
import { createLactationSearch, parseLactationProducts, validateLactationProducts } from '../src/domain/lactation-search';

const record = (id: string, name: string, safety: LactationRecord['safety'], brands: string): LactationRecord =>
  ({ id: `lac-${id}`, category: '시험', name, brands, searchProducts: [], safety, note: '시험', permits: [] });
const records = [
  record('b', '나성분 (Beta)', 'caution', '나정'),
  record('a', '가성분 (Alpha)', 'safe', '가정'),
  record('c', '다성분 (Gamma)', 'avoid', '다정'),
];
const lines = ['a||시험단일정', 'a+b||시험콜드-에스정', 'b+c|라성분,마성분|복합시험정,가성분플러스정', '|바성분|시험시럽'].join('\n');
const search = createLactationSearch(records, parseLactationProducts(lines));
const ids = (query: string) => search(query).records.map(({ id }) => id);
const names = (query: string) => search(query).products.map(({ name }) => name);

test('product lines expand to one entry per product', () => {
  assert.deepEqual(parseLactationProducts(lines).at(-1), { name: '시험시럽', cards: [], missing: ['바성분'] });
  assert.equal(parseLactationProducts(lines).length, 5);
});
test('a product name adds every linked card in safety order', () => {
  assert.deepEqual(ids('복합시험'), ['lac-b', 'lac-c']);
  assert.deepEqual(ids('시험'), ['lac-a', 'lac-b', 'lac-c']);
});
test('ungraded cards come after every graded card', () => {
  const mixed = createLactationSearch([record('d', '라성분 (Delta)', 'ungraded', '라정'), ...records], []);
  assert.deepEqual(mixed('').records.map(({ id }) => id), ['lac-a', 'lac-b', 'lac-c', 'lac-d']);
});
test('products starting with the query come first, then shorter names', () =>
  assert.deepEqual(names('시험'), ['시험시럽', '시험단일정', '시험콜드-에스정', '복합시험정']));
test('spacing in a product name is ignored', () => assert.deepEqual(names('시험 콜드'), ['시험콜드-에스정']));
test('an ingredient query does not pull in combination products', () => {
  assert.deepEqual(ids('가성분'), ['lac-a']);
  assert.deepEqual(names('가성분'), []);
});
test('a product without cards is still reported', () => {
  assert.deepEqual(ids('시험시럽'), []);
  assert.deepEqual(search('시험시럽').products[0].missing, ['바성분']);
});
test('blank and single-character queries do not search products', () => {
  assert.equal(ids(' ').length, 3);
  assert.deepEqual(names(' '), []);
  assert.deepEqual(names('정'), []);
});

const known = new Set(records.map(({ id }) => id));
test('valid product lines', () => assert.deepEqual(validateLactationProducts(lines, known), []));
const broken: [string, string, string][] = [
  ['unknown card', 'x||시험정', 'unknown card'],
  ['missing part', 'a|시험정', '3 parts'],
  ['no product', 'a||', 'no product name'],
  ['repeated product', 'a||시험정,시험정', 'repeated product'],
  ['repeated ingredient', 'a|라성분,라성분|시험정', 'repeated ingredient'],
  ['blank ingredient', 'a|라성분,|시험정', 'blank or untrimmed'],
  ['repeated composition', 'a||시험정\na||다른정', 'duplicate composition'],
];
for (const [name, text, message] of broken) {
  test(`product lines: ${name}`, () => assert.ok(validateLactationProducts(text, known).some(error => error.includes(message))));
}

// 성분명 일부가 겹쳐 잘못 이어지기 쉬운 제품과, 제형이 달라 잇지 않아야 하는 제품.
const real = createLactationSearch(LACTATION_RECORDS, parseLactationProducts(LACTATION_PRODUCT_LINES));
const product = (name: string) => {
  const found = real(name).products.find(entry => entry.name === name);
  assert.ok(found, `${name} is not in the product table`);
  return found;
};
const linked: [string, string[], string[]][] = [
  ['탁센연질캡슐', ['lac-naproxen'], []],
  ['맥시부펜시럽', ['lac-dexibuprofen'], []],
  ['콘티맥스1200경구용겔', ['lac-chondroitin'], []],
  ['콘택골드캡슐', ['lac-belladonna', 'lac-chlorpheniramine', 'lac-phenylephrine'], []],
  ['비오플250캡슐', ['lac-probiotics'], []],
  ['테라플루나이트타임건조시럽', ['lac-acetaminophen', 'lac-phenylephrine'], ['페니라민']],
  ['지노베타딘질좌제', ['lac-povidone-iodine-vaginal'], []],
  ['복합마데카솔연고', ['lac-hydrocortisone-topical', 'lac-triple-antibiotic'], ['센텔라']],
];
for (const [name, cards, missing] of linked) {
  test(`product table: ${name}`, () => {
    assert.deepEqual([...product(name).cards].sort(), cards);
    assert.deepEqual(product(name).missing, missing);
  });
}
