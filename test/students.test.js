// The optional Students sheet (学生资料): read by column name, kept with the stored workbook,
// and shared with Ask AI without phone numbers or addresses.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readWorkbook, workbookScenario, readStudents, withStudents, studentSheet } from '../src/data/workbook.js';
import { extraTables } from '../src/briefs/chat-tools.js';
import { setLocale } from '../src/i18n/i18n.js';

setLocale('en');
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const bytes = file => { const b = readFileSync(path.join(root, 'data/templates', file)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };

const SHEET = [
  ['名字', '联络电话', '课程', '年级', '地址'],
  ['Ali', '012-3456789', 'Maths', 'Form 2', '1 Jalan Satu'],
  ['', '', '', '', ''],
  ['Mei', '013-1112222', 'Science', 'Form 3', '2 Jalan Dua'],
];

test('Students sheet: Chinese or English column names, empty rows skipped', () => {
  const r = readStudents(SHEET);
  assert.equal(r.found, true);
  assert.deepEqual(r.columns, ['name', 'phone', 'course', 'grade', 'address']);
  assert.deepEqual(r.students.map(s => [s.id, s.name, s.phone, s.course, s.grade]), [['S2', 'Ali', '012-3456789', 'Maths', 'Form 2'], ['S4', 'Mei', '013-1112222', 'Science', 'Form 3']]);
  const en = readStudents([['Name', 'Phone', 'Course'], ['Lee', '011', 'Art']]);
  assert.deepEqual(en.columns, ['name', 'phone', 'course']);
  assert.equal(en.students[0].address, '');
  assert.deepEqual(readStudents(undefined), { found: false, students: [], columns: [] });
});

test('the Students sheet is found by name (学生资料 or Students) and kept with the sheets', () => {
  const all = [{ name: 'Sales', rows: [] }, { name: '学生资料', rows: SHEET }];
  assert.equal(studentSheet(all), SHEET);
  assert.deepEqual(Object.keys(withStudents({ Sales: [] }, all)), ['Sales', 'Students']);
  assert.deepEqual(Object.keys(withStudents({ Sales: [] }, [{ name: 'Other', rows: [] }])), ['Sales']);
});

test('a workbook with a Students sheet: same figures, and Ask AI gets no phones or addresses', async () => {
  const { sheets, missing } = await readWorkbook(bytes('BetterSpace_B2B.xlsx'));
  const plain = workbookScenario({ fileName: 'x.xlsx', loadedAt: '', sheets, missing });
  assert.equal(plain.students.found, false);
  assert.deepEqual(plain.extraTables, {}, 'no Students sheet → no extra table');
  const s = workbookScenario({ fileName: 'x.xlsx', loadedAt: '', sheets: { ...sheets, Students: SHEET }, missing });
  assert.equal(s.ok, true);
  assert.deepEqual(s.records, plain.records, 'the Students sheet does not change the records');
  assert.equal(s.students.students.length, 2);
  const t = extraTables(s).students;
  assert.deepEqual(t.fields, ['id', 'name', 'course', 'grade']);
  assert.deepEqual(t.names, ['name']);
  assert.ok(!JSON.stringify(t.rows).includes('012-3456789') && !JSON.stringify(t.rows).includes('Jalan'));
});
