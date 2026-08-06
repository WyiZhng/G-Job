import assert from 'node:assert/strict';
import test from 'node:test';
import { isMonthOnlyDateHint } from './dateAdapters.ts';

test('recognizes Feishu month-range controls without changing day-level controls', () => {
  assert.equal(isMonthOnlyDateHint('throne-biz-date-range-picker-input'), true);
  assert.equal(isMonthOnlyDateHint('placeholder YYYY-MM-DD'), false);
});
