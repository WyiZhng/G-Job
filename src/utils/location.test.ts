import assert from 'node:assert/strict';
import test from 'node:test';
import { buildLocationCandidates } from './location.ts';

test('splits multi-city preferences and keeps current address as fallback', () => {
  assert.deepEqual(buildLocationCandidates('杭州、上海', '杭州市'), ['杭州', '上海', '杭州市']);
});

test('deduplicates broad location values and their fallback', () => {
  assert.deepEqual(buildLocationCandidates('中国大陆', '中国大陆'), ['中国大陆']);
});
