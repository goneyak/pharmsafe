import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateMedications } from '../src/domain/medication-validation';

const base = { id: 'a', name: 'Synthetic', category: '입덧', pregnancySafety: 'caution', pregnancyNote: 'Test fixture', source: { document: 'Fixture', page: 1 } };
const errors = (...records: unknown[]) => validateMedications(records).errors;
test('valid record', () => assert.deepEqual(errors(base), []));
test('missing optional brands allowed', () => assert.deepEqual(errors(base), []));
test('invalid object', () => assert.ok(errors(null).length));
test('empty dataset', () => assert.ok(errors().length));
test('duplicate id', () => assert.ok(errors(base, base).some(e => e.includes('duplicate id'))));
test('blank required field', () => assert.ok(errors({...base, name: ' '}).length));
test('invalid safety', () => assert.ok(errors({...base, pregnancySafety: 'unknown'}).length));
test('unreachable category', () => assert.ok(errors({...base, category: 'unknown'}).length));
test('invalid brands type', () => assert.ok(errors({...base, brands: 123}).length));
test('invalid permit label', () => assert.ok(errors({...base, permitLabel: 'unknown'}).length));
test('invalid source page', () => assert.ok(errors({...base, source: {document: 'Fixture', page: 0}}).length));
test('invalid source document', () => assert.ok(errors({...base, source: {page: 1}}).length));
test('label source without page is valid but not counted as page coverage', () => {
  const r = validateMedications([{...base, source: {document: 'Label', part: 'Product'}}]);
  assert.equal(r.errors.length, 0); assert.equal(r.cited, 0); assert.ok(r.warnings.length);
});
test('missing source warns but does not fail', () => {
  const r = validateMedications([{...base, source: undefined}]);
  assert.equal(r.errors.length, 0); assert.equal(r.cited, 0); assert.ok(r.warnings.length);
});
test('unreleased lactation data fails', () => assert.ok(errors({...base, lactationNote: 'Draft'}).length));
test('conflicting labels without context fail', () => assert.ok(errors(base, {...base, id: 'b', pregnancySafety: 'avoid'}).length));
test('same context does not resolve conflict', () => assert.ok(errors({...base, indication: 'A'}, {...base, id: 'b', indication: 'A', pregnancySafety: 'avoid'}).length));
test('distinct context warns', () => {
  const r = validateMedications([{...base, indication: 'A'}, {...base, id: 'b', indication: 'B', pregnancySafety: 'avoid'}]);
  assert.equal(r.errors.length, 0); assert.ok(r.warnings.length);
});
