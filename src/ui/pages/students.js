// 学生资料 (Students): the optional Students sheet of the viewer's own workbook — name,
// phone, course, grade and address. Read on this computer only; not part of the figures.

import { h, t, add, drawer } from '../dom.js';
import { pageHead, tile, dataTable } from '../components.js';
import { scenario } from '../view-state.js';
import { pickExcel } from './excel.js';
import { tr, tl } from '../../i18n/i18n.js';

// The column names a Students sheet can use (any one per column; English or Chinese).
const COLUMN_HINT = [['name', '名字 / Name'], ['phone', '联络电话 / Phone'], ['course', '课程 / Course'], ['grade', '年级 / Grade'], ['address', '地址 / Address']];
const LABELS = { name: () => tr('Student name'), phone: () => tr('Phone'), course: () => tr('Course'), grade: () => tr('Grade'), address: () => tr('Address') };

function howToAdd() {
  return h('div', { class: 'stack' },
    t('p', tr('Add a sheet named Students (or 学生资料) to your Excel, with these column names in the first row, then read the Excel again:')),
    h('ul', { class: 'small' }, ...COLUMN_HINT.map(([, names]) => t('li', names))),
    h('button', { class: 'btn small primary', onclick: () => pickExcel() }, tl('Read the Excel again…')));
}

function studentDrawer(s) {
  drawer(s.name || s.id, h('dl', { class: 'kv' },
    ...Object.keys(LABELS).flatMap(k => [t('dt', LABELS[k]()), t('dd', s[k] || '—')]),
    t('dt', tr('Source')), t('dd', tr('Row {0} of the Students sheet', s.id.slice(1)))));
}

export function renderStudents() {
  const root = h('div', {}, pageHead(tl('Students')));
  const { found, students, columns } = scenario().students || { found: false, students: [], columns: [] };
  if (!found) {
    add(root, h('div', { class: 'card' }, t('h2', tr('Your workbook has no Students sheet yet')), howToAdd()));
    return root;
  }
  const missing = Object.keys(LABELS).filter(k => !columns.includes(k));
  if (missing.length) add(root, h('div', { class: 'banner warning' }, t('p', tr('Columns not found in the Students sheet: {0}. Use the column names below.', missing.map(k => LABELS[k]()).join(', '))), howToAdd()));
  const courses = new Set(students.map(s => s.course).filter(Boolean));
  add(root, h('div', { class: 'tiles' },
    tile({ label: tr('Students in the sheet'), value: String(students.length) }),
    columns.includes('course') ? tile({ label: tr('Courses'), value: String(courses.size) }) : null));
  add(root, h('div', { class: 'card' },
    dataTable({ rows: students, onRow: studentDrawer, sortKey: 'name', columns: Object.keys(LABELS).filter(k => columns.includes(k)).map(k => ({ key: k, label: LABELS[k]() })) }),
    t('p', tr('Phone numbers and addresses are only shown here, on this computer. Ask AI gets student names as codes, courses and grades, never phones or addresses.'), 'hint')));
  return root;
}
