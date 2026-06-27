import { DENOMINATOR_TYPES, TASK_KINDS } from "./Task.js";

export function getDenominator(task, basicInfo) {
  if (task.taskKind !== TASK_KINDS.PROGRESS) {
    return 0;
  }
  if (task.denominator?.type === DENOMINATOR_TYPES.FIXED) {
    return normalizeProgress(task.denominator.value, Number.MAX_SAFE_INTEGER);
  }
  const key = task.denominator?.key;
  return normalizeProgress(basicInfo[key], Number.MAX_SAFE_INTEGER);
}

export function normalizeProgress(value, denominator) {
  const numberValue = Number(value ?? 0);
  if (!Number.isFinite(numberValue) || numberValue < 0) {
    return 0;
  }
  return Math.min(Math.floor(numberValue), denominator);
}

export function isTaskComplete(task, state, basicInfo) {
  if (task.taskKind === TASK_KINDS.PROGRESS) {
    const denominator = getDenominator(task, basicInfo);
    if (denominator === 0) {
      return true;
    }
    return normalizeProgress(state.progress, denominator) >= denominator;
  }
  if (task.taskKind === TASK_KINDS.PARENT) {
    return state.childrenCompleted === true;
  }
  return state.completed === true;
}
