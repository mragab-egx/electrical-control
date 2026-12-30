/**
 * Fault library index.
 */

import { FAULTS_A } from './faultsDataA.js';
import { FAULTS_B } from './faultsDataB.js';
import { FAULTS_C } from './faultsDataC.js';

export const FAULTS = [...FAULTS_A, ...FAULTS_B, ...FAULTS_C];

export function findFault(id) {
  return FAULTS.find((f) => f.id === id) || null;
}

export function faultsForEquipment(equipmentId) {
  return FAULTS.filter((f) => f.equipment === equipmentId);
}
