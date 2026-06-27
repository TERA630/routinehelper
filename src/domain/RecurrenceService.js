import { RECURRENCE_TYPES } from "./Task.js";
import { getWeekday, toIsoWeekKey } from "./dateUtils.js";

export function occursOnDate(task, dateKey) {
  const recurrence = task.recurrence;
  switch (recurrence.type) {
    case RECURRENCE_TYPES.ONE_SHOT:
      return true;
    case RECURRENCE_TYPES.DAILY:
      return true;
    case RECURRENCE_TYPES.WEEKLY:
      return true;
    case RECURRENCE_TYPES.WEEKDAYS:
      return recurrence.weekdays.includes(getWeekday(dateKey));
    case RECURRENCE_TYPES.DATE_SPECIFIC:
      return recurrence.date === dateKey;
    case RECURRENCE_TYPES.UNTIL_DATE:
      return dateKey <= recurrence.untilDate;
    default:
      return false;
  }
}

export function createCompletionKey(task, dateKey) {
  switch (task.recurrence.type) {
    case RECURRENCE_TYPES.WEEKLY:
      return `${task.taskId}:${toIsoWeekKey(dateKey)}`;
    case RECURRENCE_TYPES.ONE_SHOT:
      return task.taskId;
    default:
      return `${task.taskId}:${dateKey}`;
  }
}
