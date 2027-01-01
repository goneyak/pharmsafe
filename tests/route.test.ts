import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALL_CATEGORIES, formatRoute, LANDING, nextSteps, parseRoute } from '../src/domain/route';
import { PAGE_META } from '../src/domain/page-meta';
import { CATEGORY_LEAVES } from '../src/data/categories';
import { LACTATION_NODES, LACTATION_SUB_NODES } from '../src/components/lactation-nodes';
import { findParent, SUB_NODES, SYMPTOM_NODES } from '../src/components/symptom-nodes';

/** 주소창에 적힌 주소를 읽는다. */
const open = (address: string) => parseRoute(new URL(address, 'https://example.com'));
const subIds = (nodes: typeof SUB_NODES) => Object.values(nodes).flatMap(subs => subs.map(sub => sub.id));

test('every category survives a round trip through the address', () => {
  const categories = {
    pregnancy: [ALL_CATEGORIES, ...SYMPTOM_NODES.map(node => node.id), ...CATEGORY_LEAVES, ...subIds(SUB_NODES)],
    lactation: [ALL_CATEGORIES, ...LACTATION_NODES.map(node => node.id), ...subIds(LACTATION_SUB_NODES)],
  } as const;
  for (const mode of ['pregnancy', 'lactation'] as const) {
    for (const category of categories[mode]) {
      assert.deepEqual(open(formatRoute({ mode, category })), { mode, category });
    }
  }
});

test('landing keeps the plain address, and unknown addresses open the landing page', () => {
  assert.equal(formatRoute(LANDING), '/');
  for (const address of ['/', '/#', '/#unknown', '/#landing', '/#Pregnancy', '/unknown', '/Pregnancy']) assert.deepEqual(open(address), LANDING);
});

test('a broken category falls back to all categories instead of throwing', () => {
  assert.deepEqual(open('/pregnancy#%E0%A4%A'), { mode: 'pregnancy', category: ALL_CATEGORIES });
  assert.deepEqual(open('/lactation#'), { mode: 'lactation', category: ALL_CATEGORIES });
});

test('links saved before each guide had its own address still open the same screen', () => {
  assert.deepEqual(open('/#pregnancy'), { mode: 'pregnancy', category: ALL_CATEGORIES });
  assert.deepEqual(open('/#lactation/'), { mode: 'lactation', category: ALL_CATEGORIES });
  assert.deepEqual(open(`/#pregnancy/${encodeURIComponent('결핵/바이러스')}`), { mode: 'pregnancy', category: '결핵/바이러스' });
  assert.deepEqual(open('/#pregnancy/%E0%A4%A'), { mode: 'pregnancy', category: ALL_CATEGORIES });
});

test('each screen has its own title and description', () => {
  const pages = Object.values(PAGE_META);
  for (const key of ['title', 'description'] as const) assert.equal(new Set(pages.map(page => page[key])).size, pages.length);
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
