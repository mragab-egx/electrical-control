/**
 * Language layer — Arabic / English.
 * Every screen built after v7 reads its words through p()/t() and re-renders on
 * the ec:langchange event, so no screen mixes the two languages.
 */

const KEY = 'ec_sim_lang_v1';

let lang = 'ar';
try {
  const saved = localStorage.getItem(KEY);
  if (saved === 'en' || saved === 'ar') lang = saved;
} catch (e) { /* private mode */ }

export function getLang() {
  return lang;
}

export function isRtl() {
  return lang === 'ar';
}

/** Pick a bilingual value: p({ar:'...',en:'...'}) or p('نص') */
export function p(value) {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  return value[lang] ?? value.ar ?? value.en ?? '';
}

/** Short form for inline strings */
export function t(ar, en) {
  return lang === 'ar' ? ar : en;
}

export function setLang(next) {
  if (next !== 'ar' && next !== 'en') return;
  if (next === lang) return;
  lang = next;
  try { localStorage.setItem(KEY, lang); } catch (e) { /* ignore */ }
  applyDocumentLang();
  applyStaticStrings();
  window.dispatchEvent(new CustomEvent('ec:langchange', { detail: { lang } }));
}

export function toggleLang() {
  setLang(lang === 'ar' ? 'en' : 'ar');
}

export function applyDocumentLang() {
  const html = document.documentElement;
  html.setAttribute('lang', lang);
  html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  html.classList.toggle('lang-en', lang === 'en');
}

/**
 * Static markup carries both languages:
 *   <span data-ar="المعدات" data-en="Equipment">المعدات</span>
 *   <input data-ar-ph="ابحث" data-en-ph="Search">
 *   <button data-ar-title="..." data-en-title="...">
 */
export function applyStaticStrings() {
  document.querySelectorAll('[data-ar], [data-en]').forEach((el) => {
    const val = lang === 'ar' ? el.getAttribute('data-ar') : el.getAttribute('data-en');
    if (val != null) el.textContent = val;
  });
  document.querySelectorAll('[data-ar-ph], [data-en-ph]').forEach((el) => {
    const val = lang === 'ar' ? el.getAttribute('data-ar-ph') : el.getAttribute('data-en-ph');
    if (val != null) el.setAttribute('placeholder', val);
  });
  document.querySelectorAll('[data-ar-title], [data-en-title]').forEach((el) => {
    const val = lang === 'ar' ? el.getAttribute('data-ar-title') : el.getAttribute('data-en-title');
    if (val != null) {
      el.setAttribute('title', val);
      el.setAttribute('aria-label', val);
    }
  });
  document.querySelectorAll('[data-ar-aria], [data-en-aria]').forEach((el) => {
    const val = lang === 'ar' ? el.getAttribute('data-ar-aria') : el.getAttribute('data-en-aria');
    if (val != null) el.setAttribute('aria-label', val);
  });
}

export function initLang() {
  applyDocumentLang();
  applyStaticStrings();
}

/** Small shared UI strings used by the new sections. */
export const S = {
  back: { ar: 'رجوع', en: 'Back' },
  search: { ar: 'ابحث باسم المعدة أو الكود', en: 'Search by name or code' },
  all: { ar: 'الكل', en: 'All' },
  terminals: { ar: 'الأطراف والتوصيل', en: 'Terminals & wiring' },
  ratings: { ar: 'البيانات الفنية', en: 'Ratings' },
  params: { ar: 'الإعدادات والبارامترات', en: 'Settings & parameters' },
  faults: { ar: 'الأعطال الشائعة', en: 'Common faults' },
  test: { ar: 'الاختبار بالأفوميتر', en: 'Multimeter test' },
  openFaults: { ar: 'افتح مكتبة الأعطال', en: 'Open the fault library' },
  openFault: { ar: 'مسار التشخيص', en: 'Diagnosis path' },
  tryInBench: { ar: 'جرّبه في اللوحة', en: 'Try it in the workbench' },
  typical: { ar: 'القيم التقريبية', en: 'Typical values' },
  note: { ar: 'ملاحظة', en: 'Note' },
  step: { ar: 'خطوة', en: 'Step' },
  expect: { ar: 'المتوقع', en: 'Expected' },
  symptom: { ar: 'الأعراض', en: 'Symptom' },
  causes: { ar: 'الأسباب المحتملة', en: 'Likely causes' },
  safety: { ar: 'قبل ما تبدأ', en: 'Before you start' },
  fix: { ar: 'الإصلاح', en: 'Fix' },
  prevention: { ar: 'منع التكرار', en: 'Prevent it next time' },
  save: { ar: 'حفظ', en: 'Save' },
  delete: { ar: 'حذف', en: 'Delete' },
  empty: { ar: 'مفيش سجلات لسه.', en: 'No entries yet.' },
  results: { ar: 'نتيجة', en: 'results' }
};
