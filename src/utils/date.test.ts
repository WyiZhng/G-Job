import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateAge } from './date.ts';

test('calculates age from the profile birth date', () => {
  assert.equal(calculateAge('2000-08-06', new Date('2026-08-05T00:00:00Z')), '25');
  assert.equal(calculateAge('2000-08-05', new Date('2026-08-05T00:00:00Z')), '26');
});

test('returns an empty value for invalid birth dates', () => {
  assert.equal(calculateAge('', new Date('2026-08-05T00:00:00Z')), '');
  assert.equal(calculateAge('not-a-date', new Date('2026-08-05T00:00:00Z')), '');
});
