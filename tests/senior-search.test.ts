import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SENIOR_DRUGS } from '../src/data/senior-drugs';
import { SENIOR_PRODUCT_LINES } from '../src/data/senior-products';
import { createSeniorSearch, parseSeniorProducts, validateSeniorProducts } from '../src/domain/senior-search';

const products = parseSeniorProducts(SENIOR_PRODUCT_LINES);
const search = createSeniorSearch(SENIOR_DRUGS, products);
const ids = (query: string) => search(query).records.map(({ id }) => id).sort();
const product = (name: string) => {
  const found = products.find(entry => entry.name === name);
  assert.ok(found, `${name} is not in the product table`);
  return found;
};

test('product table is valid', () => assert.deepEqual(validateSeniorProducts(SENIOR_PRODUCT_LINES, new Set(SENIOR_DRUGS.map(({ id }) => id))), []));
test('every card has at least one product', () => {
  const linked = new Set(products.flatMap(({ cards }) => cards));
  assert.deepEqual(SENIOR_DRUGS.filter(({ id }) => !linked.has(id)).map(({ id }) => id), []);
});
test('a blank query lists every card in safety order', () => {
  const order = search('').records.map(({ safety }) => safety);
  assert.equal(order.length, SENIOR_DRUGS.length);
  assert.deepEqual(order, [...order].sort((a, b) => ['safe', 'caution', 'avoid'].indexOf(a) - ['safe', 'caution', 'avoid'].indexOf(b)));
});
test('Korean, English and prescription product names find the card', () => {
  for (const query of ['졸피뎀', 'zolpidem', '스틸녹스', '졸피원']) assert.deepEqual(ids(query), ['sen-zolpidem'], query);
});
test('an ingredient query does not pull in combination products', () => {
  assert.deepEqual(search('이부프로펜').products, []);
  assert.deepEqual(ids('이부프로펜'), ['sen-ibuprofen']);
});

// 성분명 일부가 겹치거나, 허가정보에 한글 성분표가 없어 잘못 이어지기 쉬운 제품.
const linked: [string, string[], string[]][] = [
  ['테라플루나이트타임건조시럽', ['sen-pheniramine'], ['아세트아미노펜', '페닐레프린']],
  ['쎈콜노즈시럽', ['sen-brompheniramine'], ['메틸에페드린', '슈도에페드린', '아세트아미노펜']],
  ['맥시부펜시럽', ['sen-dexibuprofen'], []],
  ['데파스정', ['sen-etizolam'], []],
  ['리브락스정', ['sen-chlordiazepoxide', 'sen-clidinium'], []],
  ['미다컴주', ['sen-midazolam'], []],
  ['부스코판당의정', ['sen-butylscopolamine'], []],
  ['키미테패취', ['sen-scopolamine'], []],
  ['코푸정', ['sen-chlorpheniramine'], ['구아이페네신', '디히드로코데인', '메틸에페드린']],
];
for (const [name, cards, missing] of linked) {
  test(`product table: ${name}`, () => {
    assert.deepEqual([...product(name).cards].sort(), cards);
    assert.deepEqual(product(name).missing, missing);
  });
}
test('topical products are left out', () => {
  assert.deepEqual(products.filter(({ name }) => /플라스타|카타플라스마|연고|크림|점안|나잘|점비/.test(name)), []);
});
