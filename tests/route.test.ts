import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALL_CATEGORIES, formatRoute, LANDING, nextSteps, parseRoute } from '../src/domain/route';
import { CATEGORY_LEAVES } from '../src/data/categories';
import { LACTATION_NODES, LACTATION_SUB_NODES } from '../src/components/lactation-nodes';
import { SENIOR_NODES } from '../src/components/senior-nodes';
import { findParent, SUB_NODES, SYMPTOM_NODES } from '../src/components/symptom-nodes';

const subIds = (nodes: typeof SUB_NODES) => Object.values(nodes).flatMap(subs => subs.map(sub => sub.id));

test('every category survives a round trip through the address', () => {
  const categories = {
    pregnancy: [ALL_CATEGORIES, ...SYMPTOM_NODES.map(node => node.id), ...CATEGORY_LEAVES, ...subIds(SUB_NODES)],
    lactation: [ALL_CATEGORIES, ...LACTATION_NODES.map(node => node.id), ...subIds(LACTATION_SUB_NODES)],
    geriatric: [ALL_CATEGORIES, ...SENIOR_NODES.map(node => node.id)],
  } as const;
  for (const mode of ['pregnancy', 'lactation', 'geriatric'] as const) {
    for (const category of categories[mode]) {
      assert.deepEqual(parseRoute(formatRoute({ mode, category })), { mode, category });
    }
  }
});

test('landing keeps the plain address, and unknown addresses open the landing page', () => {
  assert.equal(formatRoute(LANDING), '');
  for (const hash of ['', '#', '#unknown', '#landing', '#Pregnancy']) assert.deepEqual(parseRoute(hash), LANDING);
});

test('a broken category falls back to all categories instead of throwing', () => {
  assert.deepEqual(parseRoute('#pregnancy/%E0%A4%A'), { mode: 'pregnancy', category: ALL_CATEGORIES });
  assert.deepEqual(parseRoute('#lactation/'), { mode: 'lactation', category: ALL_CATEGORIES });
});

test('steps count from the landing page, and stay unknown when it was never visited', () => {
  assert.equal(nextSteps('landing', undefined), 1);
  assert.equal(nextSteps('pregnancy', 1), 2);
  assert.equal(nextSteps('pregnancy', undefined), undefined);
});

test('the parent of a sub category is found on both maps', () => {
  assert.equal(findParent(SUB_NODES, '입덧'), '소화기');
  assert.equal(findParent(SUB_NODES, '소화기'), '소화기');
  assert.equal(findParent(SUB_NODES, '면역/염증'), null);
  assert.equal(findParent(LACTATION_SUB_NODES, '코막힘'), '감기');
});
