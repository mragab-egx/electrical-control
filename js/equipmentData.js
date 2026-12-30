/**
 * Equipment index — one page per equipment type, plus the two tool pages that
 * used to live under the old "Tools" tab (connector pinouts and the camera reader).
 */

import { CONTROL_EQUIPMENT } from './equipmentControl.js';
import { MOTION_EQUIPMENT } from './equipmentMotion.js';
import { POWER_EQUIPMENT } from './equipmentPower.js';
import { AUTO_EQUIPMENT } from './equipmentAuto.js';

export const EQUIPMENT = [
  ...CONTROL_EQUIPMENT,
  ...MOTION_EQUIPMENT,
  ...POWER_EQUIPMENT,
  ...AUTO_EQUIPMENT
];

export const GROUPS = [
  { id: 'all', name: { ar: 'الكل', en: 'All' } },
  { id: 'control', name: { ar: 'التحكم', en: 'Control' } },
  { id: 'motion', name: { ar: 'الحركة والدرايف', en: 'Motion & drives' } },
  { id: 'power', name: { ar: 'الطاقة والحماية', en: 'Power & protection' } },
  { id: 'auto', name: { ar: 'الأتمتة والحساسات', en: 'Automation & sensors' } }
];

export const EXTRA_PAGES = [
  {
    id: 'connectors',
    code: 'PIN',
    group: 'all',
    name: { ar: 'الموصلات والكابلات', en: 'Connectors & cables' },
    tag: { ar: 'RS-232 · USB · HDMI · RJ45', en: 'RS-232 · USB · HDMI · RJ45' },
    extra: 'pinouts'
  },
  {
    id: 'manuals',
    code: 'PDF',
    group: 'all',
    name: { ar: 'المانوالات وقراءة الأكواد', en: 'Manuals & code reading' },
    tag: { ar: 'افتح PDF وابحث جواه · اقرا كود القطعة من صورة', en: 'Open and search a PDF · read a part code from a photo' },
    extra: 'manuals'
  },
  {
    id: 'reader',
    code: 'CAM',
    group: 'all',
    name: { ar: 'قارئ القطع بالكاميرا', en: 'Component camera reader' },
    tag: { ar: 'قراءة كود القطعة من صورة', en: 'Read a part code from a photo' },
    extra: 'reader'
  }
];

export function findEquipment(id) {
  return EQUIPMENT.find((e) => e.id === id) || null;
}

export function equipmentLabel(id) {
  const e = findEquipment(id);
  return e ? e.name : { ar: id, en: id };
}
