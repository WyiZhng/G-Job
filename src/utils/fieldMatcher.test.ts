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

test('recognizes Lenovo education placeholders as education fields', () => {
  assert.equal(FieldMatcher.inferSectionFromLabel('请选择学历'), 'education');
  assert.equal(FieldMatcher.inferSectionFromLabel('请选择培养方式'), 'education');
  assert.equal(FieldMatcher.inferSectionFromLabel('请填写院系'), 'education');
  assert.equal(FieldMatcher.inferSectionFromLabel('请选择年级排名'), 'education');
});

test('matches Lenovo education ranking and experience flags', () => {
  assert.deepEqual(
    FieldMatcher.matchFieldType('', '', '', '年级排名', 'text', '', 'education'),
    { fieldType: FieldType.RANKING, confidence: 1 }
  );
  assert.deepEqual(
    FieldMatcher.matchFieldType('', '', '', '是否有实习经验', 'text', '', 'experience'),
    { fieldType: FieldType.HAS_INTERNSHIP, confidence: 1 }
  );
  assert.deepEqual(
    FieldMatcher.matchFieldType('', '', '', '是否有项目经验', 'text', '', 'projects'),
    { fieldType: FieldType.HAS_PROJECT, confidence: 1 }
  );
});

test('recognizes Lenovo required education labels with inline instructions', () => {
  assert.equal(FieldMatcher.inferSectionFromLabel('学历（请从本科学历填写至最高学历）'), 'education');
});
