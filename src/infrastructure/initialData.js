import { DENOMINATOR_TYPES, RECURRENCE_TYPES, TASK_KINDS, createTask } from "../domain/Task.js";
import { createTaskTiming } from "../domain/TaskTiming.js";

export const INITIAL_DATA_VERSION = 1;

export function createInitialTasks() {
  return [
    createTask({ taskId: "initial-temperature-check", name: "熱型確認", taskKind: TASK_KINDS.PROGRESS, recurrence: { type: RECURRENCE_TYPES.DAILY }, denominator: basic("patientCount") }),
    createTask({ taskId: "initial-severe-check", name: "重症者確認", taskKind: TASK_KINDS.PROGRESS, recurrence: { type: RECURRENCE_TYPES.DAILY }, denominator: basic("severePatientCount") }),
    createTask({ taskId: "initial-infusion-check", name: "注射確認", taskKind: TASK_KINDS.PROGRESS, recurrence: { type: RECURRENCE_TYPES.DAILY }, denominator: basic("infusionPatientCount") }),
    createTask({ taskId: "initial-prescription-check", name: "処方確認", taskKind: TASK_KINDS.PROGRESS, recurrence: { type: RECURRENCE_TYPES.DAILY }, denominator: basic("patientCount") }),
    createTask({ taskId: "initial-outpatient-prep", name: "外来予習", taskKind: TASK_KINDS.PROGRESS, recurrence: { type: RECURRENCE_TYPES.DAILY }, denominator: { type: DENOMINATOR_TYPES.FIXED, value: 1 } }),
    createTask({ taskId: "initial-paperwork", name: "書類記入", taskKind: TASK_KINDS.SINGLE_ACTION, recurrence: { type: RECURRENCE_TYPES.DAILY } }),
    createTask({ taskId: "initial-incident-approval", name: "インシデント決裁", taskKind: TASK_KINDS.SINGLE_ACTION, recurrence: { type: RECURRENCE_TYPES.WEEKLY } }),
    createTask({ taskId: "initial-form-one", name: "様式1記入", taskKind: TASK_KINDS.SINGLE_ACTION, recurrence: { type: RECURRENCE_TYPES.WEEKLY } }),
  ];
}

export function createInitialTaskTimings() {
  return [
    timing("initial-tue-before", "火曜日外来前", 2, "06:30", "09:00"),
    timing("initial-tue-clinic", "火曜日外来", 2, "09:00", "12:30"),
    timing("initial-tue-after", "火曜日外来後", 2, "12:30", "13:10"),
    timing("initial-tue-endo-gap", "火曜日内視鏡間", 2, "13:10", "16:00"),
    timing("initial-tue-endo-after", "火曜日内視鏡後", 2, "16:00", "18:00"),
    timing("initial-wed-before", "水曜日内視鏡前", 3, "06:30", "09:00"),
    timing("initial-wed-endo", "水曜日内視鏡中", 3, "09:00", "11:40"),
    timing("initial-wed-noon", "水曜日昼", 3, "11:40", "13:30"),
    timing("initial-wed-visit-gap", "カンファ往診合間", 3, "13:30", "15:00"),
    timing("initial-wed-after", "往診・カンファ後", 3, "15:00", "18:00"),
    timing("initial-thu-before", "木曜日外来前", 4, "06:30", "09:00"),
    timing("initial-thu-clinic", "木曜日外来", 4, "09:00", "12:30"),
    timing("initial-thu-after", "木曜日外来後", 4, "12:30", "16:00"),
    timing("initial-thu-before-home", "木曜日帰宅前", 4, "16:00", "18:00"),
    timing("initial-fri-before", "金曜日内視鏡前", 5, "06:30", "09:00"),
    timing("initial-fri-endo", "金曜日内視鏡中", 5, "09:00", "11:40"),
    timing("initial-fri-noon", "金曜日昼", 5, "11:40", "13:30"),
    timing("initial-fri-endo-gap", "金曜日内視鏡間", 5, "13:30", "16:00"),
    timing("initial-fri-late", "金曜日居残り", 5, "16:00", "20:00"),
  ];
}

export function createInitialAssignments(tasks, timings) {
  return timings.flatMap((taskTiming) =>
    tasks.map((task, index) => ({
      taskTimingId: taskTiming.taskTimingId,
      taskId: task.taskId,
      sortOrder: index,
    })),
  );
}

function basic(key) {
  return { type: DENOMINATOR_TYPES.BASIC_INFO, key };
}

function timing(taskTimingId, name, weekday, startTime, endTime) {
  return createTaskTiming({ taskTimingId, name, weekday, startTime, endTime });
}
