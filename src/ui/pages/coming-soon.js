// Menu pages that are planned but not built yet: 学生资料 (Students) and 电子发票 (e-invoice).
// They show what the page is for and that it is not ready, so nothing looks finished when it is not.

import { h, t } from '../dom.js';
import { pageHead } from '../components.js';
import { icon } from '../icons.js';
import { tr, tl } from '../../i18n/i18n.js';

function comingSoon(title, iconName, what) {
  return h('div', {}, pageHead(title),
    h('div', { class: 'card' },
      h('h2', {}, icon(iconName), ' ', tr('Coming soon')),
      t('p', what),
      t('p', tr('This page is not built yet. Nothing on it is calculated from your Excel.'), 'small ink2')));
}

export function renderStudents() {
  return comingSoon(tl('Students'), 'students', tr('A place for student records: names, classes, contact details and enrolment.'));
}

export function renderEInvoice() {
  return comingSoon(tl('E-invoice'), 'einvoice', tr('A place to prepare and keep track of e-invoices.'));
}
