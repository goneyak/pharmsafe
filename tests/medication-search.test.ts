import { test } from 'node:test';
import assert from 'node:assert/strict';
import { searchMedications } from '../src/domain/medication-search';
import { CATEGORY_PARENTS } from '../src/data/categories';
import type { Medication } from '../src/data/medications';

const parent = Object.keys(CATEGORY_PARENTS)[0];
const child = CATEGORY_PARENTS[parent][0];
const other = '__test_other__';
const base = { pregnancySafety: 'caution', pregnancyNote: 'Synthetic test fixture' } as const;
const records: Medication[] = [
  { ...base, id: 'a', name: '테스트 Alpha', category: child },
  { ...base, id: 'b', name: 'Beta', brands: 'ExampleBrand', category: other },
];
const ids = (query: string, category = '전체') =>
  searchMedications(records, query, category).map(m => m.id);

test('empty query returns all records in original order', () => assert.deepEqual(ids(''), ['a', 'b']));
test('ingredient search is case insensitive', () => assert.deepEqual(ids('ALPHA'), ['a']));
test('Korean substring search', () => assert.deepEqual(ids('테스트'), ['a']));
test('brand search tolerates missing brands on other records', () => assert.deepEqual(ids('examplebrand'), ['b']));
test('unknown query returns no records without throwing', () => assert.deepEqual(ids('missing'), []));
test('leaf category filters results', () => assert.deepEqual(ids('', other), ['b']));
test('parent category includes child records', () => assert.deepEqual(ids('', parent), ['a']));
test('query and category are combined', () => assert.deepEqual(ids('Beta', parent), []));
test('unknown category does not match inherited object properties', () => assert.deepEqual(ids('', 'toString'), []));
test('empty dataset returns no records', () => assert.deepEqual(searchMedications([], '', '전체'), []));

test('leading and trailing whitespace is ignored', () => assert.deepEqual(ids('  Alpha  '), ['a']));
test('whitespace-only query retains category filtering', () => assert.deepEqual(ids(' \t\n ', parent), ['a']));
test('decomposed Korean input matches composed names', () => assert.deepEqual(ids('테스트'.normalize('NFD')), ['a']));
test('repeated internal whitespace is normalized', () => assert.deepEqual(ids('테스트   Alpha'), ['a']));
test('brand query uses the same normalization', () => assert.deepEqual(ids('  EXAMPLEbrand  '), ['b']));
