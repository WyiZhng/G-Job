import assert from 'node:assert/strict';
import test from 'node:test';
import { findCustomInformation, normalizeCustomFieldKey } from './customFieldMatcher.ts';

test('normalizes punctuation used by form labels', () => {
  assert.equal(normalizeCustomFieldKey(' 是否能够提前实习？ '), '是否能够提前实习');
});

test('matches custom information by exact normalized label', () => {
  const result = findCustomInformation(
    ['是否能够提前实习？', 'can_intern_early'],
    [
      { id: '1', name: '是否能够提前实习', content: '是' },
      { id: '2', name: '其他', content: '不要使用' },
    ]
  );

  assert.equal(result?.content, '是');
});

test('does not use partial custom information matches', () => {
  const result = findCustomInformation(
    ['实习'],
    [{ id: '1', name: '实习城市', content: '杭州' }]
  );

  assert.equal(result, undefined);
});
