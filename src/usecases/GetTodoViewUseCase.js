import { getDenominator, isTaskComplete, normalizeProgress } from "../domain/CompletionService.js";
import { createCompletionKey, occursOnDate } from "../domain/RecurrenceService.js";
import { TASK_KINDS } from "../domain/Task.js";
import { firstTimingForDate, sortedTimingsForDate } from "../domain/TaskTimingService.js";
import { WEEKDAY_LABELS } from "../domain/dateUtils.js";

export class GetTodoViewUseCase {
  constructor(repositories) {
    this.repositories = repositories;
  }

  execute({ dateKey, taskTimingId }) {
    const tasks = this.repositories.tasks.load();
    const timings = this.repositories.timings.load();
    const assignments = this.repositories.assignments.load();
    const completionStates = this.repositories.state.loadCompletionStates();
    const progressStates = this.repositories.state.loadProgressStates();
    const basicInfo = this.repositories.basicInfo.loadByDate(dateKey);

    const availableTimings = sortedTimingsForDate(dateKey, timings);
    const selectedTiming = availableTimings.find((timing) => timing.taskTimingId === taskTimingId)
      ?? firstTimingForDate(dateKey, timings)?.timing
      ?? null;

    const taskById = new Map(tasks.map((task) => [task.taskId, task]));
    const rows = selectedTiming
      ? assignments
        .filter((assignment) => assignment.taskTimingId === selectedTiming.taskTimingId)
        .sort((left, right) => left.sortOrder - right.sortOrder)
        .map((assignment) => taskById.get(assignment.taskId))
        .filter((task) => task?.enabled && occursOnDate(task, dateKey))
        .map((task) => {
          const completionKey = createCompletionKey(task, dateKey);
          const denominator = getDenominator(task, basicInfo);
          const progress = normalizeProgress(progressStates[completionKey], denominator);
          const completed = isTaskComplete(task, { completed: completionStates[completionKey] === true, progress }, basicInfo);
          return {
            task,
            completionKey,
            denominator,
            progress,
            completed,
            statusText: createStatusText(task.taskKind, progress, denominator),
          };
        })
      : [];

    return {
      dateKey,
      weekdayLabel: WEEKDAY_LABELS[new Date(`${dateKey}T00:00:00`).getDay()],
      selectedTiming,
      availableTimings,
      basicInfo,
      incompleteRows: rows.filter((row) => !row.completed),
      completedRows: rows.filter((row) => row.completed),
    };
  }
}

function createStatusText(taskKind, progress, denominator) {
  if (taskKind !== TASK_KINDS.PROGRESS) {
    return "";
  }
  if (denominator === 0) {
    return "対象なし";
  }
  return `${progress} / ${denominator}`;
}
