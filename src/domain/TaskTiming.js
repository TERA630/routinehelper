import { createId } from "./Task.js";

/**
 * @typedef {{
 *   taskTimingId: string,
 *   name: string,
 *   weekday: number,
 *   startTime: string,
 *   endTime: string
 * }} TaskTiming
 */

/**
 * @param {Partial<TaskTiming>} input
 * @returns {TaskTiming}
 */
export function createTaskTiming(input) {
  const name = String(input.name ?? "").trim();
  if (!name) {
    throw new Error("タスクタイミング名は必須です");
  }
  const weekday = Number(input.weekday);
  if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6) {
    throw new Error("曜日は必須です");
  }
  if (!isValidTime(input.startTime) || !isValidTime(input.endTime)) {
    throw new Error("時刻はHH:mmで入力してください");
  }
  if (compareTime(input.startTime, input.endTime) >= 0) {
    throw new Error("開始時刻は終了時刻より前にしてください");
  }

  return {
    taskTimingId: input.taskTimingId ?? createId("timing"),
    name,
    weekday,
    startTime: input.startTime,
    endTime: input.endTime,
  };
}

export function isOverlappingTiming(candidate, timings) {
  return timings.some((timing) => {
    if (timing.taskTimingId === candidate.taskTimingId || timing.weekday !== candidate.weekday) {
      return false;
    }
    return compareTime(candidate.startTime, timing.endTime) < 0 && compareTime(candidate.endTime, timing.startTime) > 0;
  });
}

export function compareTime(left, right) {
  return toMinutes(left) - toMinutes(right);
}

export function isInTiming(time, timing) {
  return compareTime(time, timing.startTime) >= 0 && compareTime(time, timing.endTime) < 0;
}

function isValidTime(value) {
  return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function toMinutes(value) {
  const [hour, minute] = value.split(":").map(Number);
  return hour * 60 + minute;
}
