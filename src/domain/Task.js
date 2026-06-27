export const TASK_KINDS = Object.freeze({
  SINGLE_ACTION: "singleAction",
  PROGRESS: "progress",
  PARENT: "parent",
});

export const RECURRENCE_TYPES = Object.freeze({
  ONE_SHOT: "oneShot",
  DAILY: "daily",
  WEEKLY: "weekly",
  WEEKDAYS: "weekdays",
  DATE_SPECIFIC: "dateSpecific",
  UNTIL_DATE: "untilDate",
});

export const DENOMINATOR_TYPES = Object.freeze({
  BASIC_INFO: "basicInfo",
  FIXED: "fixed",
});

/**
 * @typedef {{type: string, weekdays?: number[], date?: string, untilDate?: string}} Recurrence
 * @typedef {{type: string, key?: string, value?: number}} DenominatorRef
 * @typedef {{
 *   taskId: string,
 *   name: string,
 *   taskKind: string,
 *   recurrence: Recurrence,
 *   denominator?: DenominatorRef,
 *   enabled: boolean,
 *   childTaskIds?: string[]
 * }} Task
 */

/**
 * @param {Partial<Task>} input
 * @returns {Task}
 */
export function createTask(input) {
  const name = String(input.name ?? "").trim();
  if (!name) {
    throw new Error("タスク名は必須です");
  }

  const taskKind = input.taskKind ?? TASK_KINDS.SINGLE_ACTION;
  const recurrence = input.recurrence ?? { type: RECURRENCE_TYPES.DAILY };
  validateTaskKind(taskKind);
  validateRecurrence(recurrence);

  if (taskKind === TASK_KINDS.PROGRESS && !input.denominator) {
    throw new Error("進捗タスクには分母参照が必要です");
  }

  return {
    taskId: input.taskId ?? createId("task"),
    name,
    taskKind,
    recurrence,
    denominator: input.denominator,
    enabled: input.enabled ?? true,
    childTaskIds: input.childTaskIds ?? [],
  };
}

export function createId(prefix) {
  const random = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}

function validateTaskKind(taskKind) {
  if (!Object.values(TASK_KINDS).includes(taskKind)) {
    throw new Error("不正なtaskKindです");
  }
}

export function validateRecurrence(recurrence) {
  if (!Object.values(RECURRENCE_TYPES).includes(recurrence.type)) {
    throw new Error("不正なrecurrenceTypeです");
  }
  if (recurrence.type === RECURRENCE_TYPES.WEEKDAYS && (!recurrence.weekdays || recurrence.weekdays.length === 0)) {
    throw new Error("曜日指定が必要です");
  }
  if (recurrence.type === RECURRENCE_TYPES.DATE_SPECIFIC && !recurrence.date) {
    throw new Error("指定日付が必要です");
  }
  if (recurrence.type === RECURRENCE_TYPES.UNTIL_DATE && !recurrence.untilDate) {
    throw new Error("終了日が必要です");
  }
}
