import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateLactation } from '../src/domain/lactation-validation';

const taxonomy = { categories: ['감기', '술·담배'], subCategories: { '감기': ['코막힘'] } };
const permit = { level: 'consult', text: '주의', scope: '단일제', product: { name: '시험정', itemSeq: '200000001' } };
const cold = {
  id: 'a', category: '감기', subCategory: '코막힘', name: '시험약 (Synthetic)', brands: '시험정', searchProducts: ['시험정'], safety: 'safe', note: '시험',
  permits: [permit], guide: { verdict: '사용 가능' }, infantDose: { label: '1~2%', typical: 1, max: 2 }, lactMed: { id: 'LM1', revised: '2026-01-15' },
};
const alcohol = { ...cold, id: 'b', category: '술·담배', subCategory: undefined, name: '술 (Alcohol)', permits: [] };
const errors = (record: unknown) => validateLactation([record, alcohol], taxonomy).errors;

test('valid lactation records', () => assert.deepEqual(errors(cold), []));
const who = { section: '27', page: 27 };
test('record graded from WHO only is valid', () => assert.deepEqual(errors({ ...cold, guide: undefined, lactMed: undefined, who }), []));
test('ungraded record without sources is valid', () => assert.deepEqual(errors({ ...cold, safety: 'ungraded', guide: undefined, lactMed: undefined }), []));
test('empty lactation dataset fails', () => assert.ok(validateLactation([], taxonomy).errors.length));

const broken: [string, unknown, string][] = [
  ['invalid object', null, 'invalid object'],
  ['duplicate id', { ...cold, id: 'b' }, 'duplicate id'],
  ['duplicate name', { ...cold, name: alcohol.name }, 'duplicate name'],
  ['name without English', { ...cold, name: '시험약' }, 'name must be'],
  ['blank note', { ...cold, note: ' ' }, 'missing or invalid note'],
  ['unknown safety', { ...cold, safety: 'unknown' }, 'invalid safety'],
  ['unknown category', { ...cold, category: '없음' }, 'unreachable category'],
  ['missing subcategory', { ...cold, subCategory: undefined }, 'unreachable subCategory'],
  ['repeated search product', { ...cold, searchProducts: ['가', '가'] }, 'duplicate searchProducts'],
  ['unknown permit level', { ...cold, permits: [{ ...permit, level: 'unknown' }] }, 'invalid permit'],
  ['malformed product code', { ...cold, permits: [{ ...permit, product: { name: '시험정', itemSeq: '123' } }] }, 'invalid permit'],
  ['unknown guide verdict', { ...cold, guide: { verdict: '금지' } }, 'invalid guide'],
  ['malformed revision date', { ...cold, lactMed: { id: 'LM1', revised: '2026.1.15' } }, 'invalid lactMed'],
  ['no grading source', { ...cold, guide: undefined, lactMed: undefined }, 'no LactMed, MFDS guide or WHO source'],
  ['WHO beside LactMed', { ...cold, who }, 'WHO source is only for'],
  ['ungraded with WHO', { ...cold, safety: 'ungraded', guide: undefined, lactMed: undefined, who }, 'ungraded record has a grading source'],
  ['WHO without page', { ...cold, guide: undefined, lactMed: undefined, who: { section: '27' } }, 'invalid who'],
  ['ungraded with LactMed', { ...cold, safety: 'ungraded', guide: undefined }, 'ungraded record has a grading source'],
  ['ungraded with MFDS guide', { ...cold, safety: 'ungraded', lactMed: undefined }, 'ungraded record has a grading source'],
  ['dose range reversed', { ...cold, infantDose: { label: '2%', typical: 2, max: 1 } }, 'invalid infantDose'],
];
for (const [name, record, message] of broken) test(`${name} fails`, () => assert.ok(errors(record).some(e => e.includes(message)), errors(record).join()));

test('category without records fails', () => assert.ok(validateLactation([cold], taxonomy).errors.some(e => e.includes('without records: 술·담배'))));
