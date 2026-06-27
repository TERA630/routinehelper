/**
 * @typedef {{
 *   patientCount: number,
 *   infusionPatientCount: number,
 *   severePatientCount: number
 * }} BasicInfo
 */

/**
 * @param {Partial<BasicInfo>} input
 * @returns {BasicInfo}
 */
export function createBasicInfo(input = {}) {
  return {
    patientCount: normalizeCount(input.patientCount),
    infusionPatientCount: normalizeCount(input.infusionPatientCount),
    severePatientCount: normalizeCount(input.severePatientCount),
  };
}

export function normalizeCount(value) {
  const numberValue = Number(value ?? 0);
  if (!Number.isFinite(numberValue) || numberValue < 0) {
    return 0;
  }
  return Math.floor(numberValue);
}
