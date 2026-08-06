import assert from 'node:assert/strict';
import test from 'node:test';
import { FieldType } from '../shared/types.ts';
import { FieldMatcher } from './fieldMatcher.ts';

test('matches Feishu education ranking fields as ranking', () => {
  const result = FieldMatcher.matchFieldType(
    '',
    'academic_ranking',
    '',
    '成绩排名',
    'text',
    '',
    'education'
  );

  assert.deepEqual(result, { fieldType: FieldType.RANKING, confidence: 1 });
});

test('matches Feishu internship availability fields as personal fields', () => {
  const result = FieldMatcher.matchFieldType(
    '',
    'available_internship_date',
    '',
    '最快实习时间',
    'text',
    '',
    'personal'
  );

  assert.deepEqual(result, { fieldType: FieldType.AVAILABLE_DATE, confidence: 1 });
});

test('matches current location aliases without confusing expected location', () => {
  const result = FieldMatcher.matchFieldType(
    '',
    'location',
    '',
    '所在地点',
    'text',
    '',
    'personal'
  );

  assert.deepEqual(result, { fieldType: FieldType.CURRENT_ADDRESS, confidence: 1 });
});

test('matches age as a personal field', () => {
  const result = FieldMatcher.matchFieldType('', 'age', '', '年龄', 'text', '', 'personal');

  assert.deepEqual(result, { fieldType: FieldType.AGE, confidence: 1 });
});
