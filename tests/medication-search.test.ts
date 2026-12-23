import { test } from 'node:test';
import assert from 'node:assert/strict';
import { searchMedications } from '../src/domain/medication-search';
import { sortBySafety } from '../src/domain/safety-order';
import { CATEGORY_PARENTS } from '../src/data/categories';
import { MEDICATIONS, type Medication } from '../src/data/medications';
import { SEARCH_ALIASES } from '../src/data/search-aliases';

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

const found = (query: string) => searchMedications(MEDICATIONS, query, '전체').map(m => m.id);
test('official Korean spelling finds the card', () => {
  assert.ok(found('클래리트로마이신').includes('9-12-clarithromycin'));
  assert.ok(found('레플루노미드').includes('18-6-leflunomide'));
});
test('Korean name finds a card that lists the ingredient in English only', () =>
  assert.deepEqual(found('클로자핀'), ['6-sz-2']));
test('alias matches whole English words only', () => {
  const fixtures: Medication[] = [
    { ...base, id: 'c', name: 'Cetirizine', category: other },
    { ...base, id: 'l', name: 'Levocetirizine', category: other },
  ];
  assert.deepEqual(searchMedications(fixtures, '세티리진', '전체').map(m => m.id), ['c', 'l']);
  assert.deepEqual(searchMedications(fixtures, '레보세티리진', '전체').map(m => m.id), ['l']);
});
test('single-character query does not use aliases', () => {
  const fixture: Medication[] = [{ ...base, id: 'c', name: 'Clozapine', category: other }];
  assert.deepEqual(searchMedications(fixture, '클', '전체'), []);
});
test('every alias finds at least one card', () => {
  for (const [term, aliases] of Object.entries(SEARCH_ALIASES)) {
    const fixtureNames = MEDICATIONS.filter(m => m.name.toLowerCase().includes(term.toLowerCase()));
    assert.ok(fixtureNames.length, `${term} is not in any card name`);
    for (const alias of aliases) assert.ok(found(alias).length, `${alias} finds nothing`);
  }
});

test('cards are ordered safe, caution, avoid and keep their order within a level', () => {
  const levels = [['a', 'avoid'], ['b', 'caution'], ['c', 'safe'], ['d', 'caution'], ['e', 'safe']] as const;
  assert.deepEqual(sortBySafety(levels, ([, level]) => level).map(([id]) => id), ['c', 'e', 'b', 'd', 'a']);
  assert.deepEqual(levels.map(([id]) => id), ['a', 'b', 'c', 'd', 'e']);
});

test('sorting by safety keeps every medication', () => {
  const sorted = sortBySafety(MEDICATIONS, medication => medication.pregnancySafety);
  assert.deepEqual(sorted.map(m => m.id).sort(), MEDICATIONS.map(m => m.id).sort());
});
