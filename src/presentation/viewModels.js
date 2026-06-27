import { DENOMINATOR_TYPES, RECURRENCE_TYPES, TASK_KINDS } from "../domain/Task.js";

export const taskKindOptions = [
  [TASK_KINDS.SINGLE_ACTION, "単純チェック"],
  [TASK_KINDS.PROGRESS, "進捗"],
  [TASK_KINDS.PARENT, "親タスク"],
];

export const recurrenceOptions = [
  [RECURRENCE_TYPES.ONE_SHOT, "一度だけ"],
  [RECURRENCE_TYPES.DAILY, "毎日"],
  [RECURRENCE_TYPES.WEEKLY, "毎週"],
  [RECURRENCE_TYPES.WEEKDAYS, "指定曜日"],
  [RECURRENCE_TYPES.DATE_SPECIFIC, "指定日"],
  [RECURRENCE_TYPES.UNTIL_DATE, "終了日まで"],
];

export const denominatorOptions = [
  [`${DENOMINATOR_TYPES.BASIC_INFO}:patientCount`, "患者数"],
  [`${DENOMINATOR_TYPES.BASIC_INFO}:infusionPatientCount`, "点滴患者数"],
  [`${DENOMINATOR_TYPES.BASIC_INFO}:severePatientCount`, "重症者数"],
  [`${DENOMINATOR_TYPES.FIXED}:1`, "固定値"],
];

export const weekdayOptions = [
  [0, "日"],
  [1, "月"],
  [2, "火"],
  [3, "水"],
  [4, "木"],
  [5, "金"],
  [6, "土"],
];

export function formatTiming(timing) {
  return `${timing.name} ${timing.startTime}-${timing.endTime}`;
}
