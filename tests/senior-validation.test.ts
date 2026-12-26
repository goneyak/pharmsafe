import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateSenior } from '../src/domain/senior-validation';

const drug = {
  id: 'sen-a', classId: 'nsaid', name: '시험약', nameEn: 'Synthetic', brands: '시험정', safety: 'caution', note: '시험', dose: '소량부터', dur: true, korean: '피할 약',
  contraindicated: ['소화성궤양'], riskier: ['고혈압'], products: [{ name: '시험정', itemSeq: '200000001' }],
};
const other = { ...drug, id: 'sen-b', classId: 'bladder', name: '다른약' };
const errors = (record: unknown) => validateSenior([record, other], ['nsaid', 'bladder']).errors;

test('valid geriatric records', () => assert.deepEqual(errors(drug), []));
test('empty geriatric dataset fails', () => assert.ok(validateSenior([], ['nsaid']).errors.length));

const broken: [string, unknown, string][] = [
  ['invalid object', null, 'invalid object'],
  ['duplicate id', { ...drug, id: 'sen-b' }, 'duplicate id'],
  ['duplicate name', { ...drug, name: other.name }, 'duplicate name'],
  ['id without prefix', { ...drug, id: 'a' }, 'id must start with sen-'],
  ['blank dose', { ...drug, dose: ' ' }, 'missing or invalid dose'],
  ['unknown class', { ...drug, classId: 'none' }, 'unknown class'],
  ['ungraded record', { ...drug, safety: 'ungraded' }, 'invalid safety'],
  ['missing DUR flag', { ...drug, dur: undefined }, 'invalid dur'],
  ['unknown score', { ...drug, score: 1 }, 'invalid score'],
  ['blank alternative', { ...drug, alternatives: [{ use: '통증', text: '' }] }, 'invalid alternatives'],
  ['condition listed twice', { ...drug, riskier: ['소화성궤양'] }, 'duplicate condition'],
  ['no product', { ...drug, products: [] }, 'invalid products'],
  ['malformed product code', { ...drug, products: [{ name: '시험정', itemSeq: '123' }] }, 'invalid products'],
];
for (const [name, record, message] of broken) test(`${name} fails`, () => assert.ok(errors(record).some(e => e.includes(message)), errors(record).join()));

test('class without records fails', () => assert.ok(validateSenior([drug], ['nsaid', 'bladder']).errors.some(e => e.includes('without records: bladder'))));
