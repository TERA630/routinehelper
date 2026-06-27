import { createTaskAssignment, normalizeAssignmentOrder } from "../domain/TaskAssignment.js";

export class AssignTaskToTimingUseCase {
  constructor(repositories) {
    this.repositories = repositories;
  }

  execute({ taskTimingId, taskId }) {
    const assignments = this.repositories.assignments.load();
    const sameTiming = assignments.filter((assignment) => assignment.taskTimingId === taskTimingId);
    const assignment = createTaskAssignment({ taskTimingId, taskId, sortOrder: sameTiming.length }, sameTiming);
    this.repositories.assignments.save(assignments.concat(assignment));
  }

  move({ taskTimingId, taskId, direction }) {
    const assignments = this.repositories.assignments.load();
    const others = assignments.filter((assignment) => assignment.taskTimingId !== taskTimingId);
    const sameTiming = normalizeAssignmentOrder(assignments.filter((assignment) => assignment.taskTimingId === taskTimingId));
    const index = sameTiming.findIndex((assignment) => assignment.taskId === taskId);
    const nextIndex = index + direction;
    if (index < 0 || nextIndex < 0 || nextIndex >= sameTiming.length) {
      return;
    }
    const swapped = sameTiming.slice();
    [swapped[index], swapped[nextIndex]] = [swapped[nextIndex], swapped[index]];
    this.repositories.assignments.save(others.concat(normalizeAssignmentOrder(swapped)));
  }

  remove({ taskTimingId, taskId }) {
    const assignments = this.repositories.assignments.load();
    const remaining = assignments.filter((assignment) => !(assignment.taskTimingId === taskTimingId && assignment.taskId === taskId));
    const sameTiming = normalizeAssignmentOrder(remaining.filter((assignment) => assignment.taskTimingId === taskTimingId));
    const others = remaining.filter((assignment) => assignment.taskTimingId !== taskTimingId);
    this.repositories.assignments.save(others.concat(sameTiming));
  }
}
