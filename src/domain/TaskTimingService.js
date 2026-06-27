import { addDays, getWeekday, toDateKey, toTimeKey } from "./dateUtils.js";
import { compareTime, isInTiming } from "./TaskTiming.js";

export function findInitialTiming(now, timings) {
  const dateKey = toDateKey(now);
  const timeKey = toTimeKey(now);
  return findTimingForDateAndTime(dateKey, timeKey, timings) ?? findNextTiming(dateKey, timeKey, timings);
}

export function findTimingForDateAndTime(dateKey, timeKey, timings) {
  return sortedTimingsForDate(dateKey, timings).find((timing) => isInTiming(timeKey, timing)) ?? null;
}

export function findNextTiming(dateKey, timeKey, timings) {
  const todayNext = sortedTimingsForDate(dateKey, timings).find((timing) => compareTime(timing.startTime, timeKey) > 0);
  if (todayNext) {
    return { dateKey, timing: todayNext };
  }

  for (let offset = 1; offset <= 14; offset += 1) {
    const nextDateKey = addDays(dateKey, offset);
    const nextTiming = sortedTimingsForDate(nextDateKey, timings)[0];
    if (nextTiming) {
      return { dateKey: nextDateKey, timing: nextTiming };
    }
  }
  return null;
}

export function firstTimingForDate(dateKey, timings) {
  const timing = sortedTimingsForDate(dateKey, timings)[0] ?? null;
  return timing ? { dateKey, timing } : findNextTiming(dateKey, "00:00", timings);
}

export function sortedTimingsForDate(dateKey, timings) {
  const weekday = getWeekday(dateKey);
  return timings
    .filter((timing) => timing.weekday === weekday)
    .slice()
    .sort((left, right) => compareTime(left.startTime, right.startTime));
}
