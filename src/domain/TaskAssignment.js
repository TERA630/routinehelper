/**
 * @typedef {{
 *   taskTimingId: string,
 *   taskId: string,
 *   sortOrder: number
 * }} TaskAssignment
 */

export function createTaskAssignment(input, existingAssignments) {
  if (existingAssignments.some((assignment) => assignment.taskTimingId === input.taskTimingId && assignment.taskId === input.taskId)) {
    throw new Error("同じタスクは同じタイミングに重複登録できません");
  }

  return {
    taskTimingId: input.taskTimingId,
    taskId: input.taskId,
    sortOrder: Number(input.sortOrder ?? existingAssignments.length),
  };
}

export function normalizeAssignmentOrder(assignments) {
  return assignments
    .slice()
    .sort((left, right) => left.sortOrder - right.sortOrder)
    .map((assignment, index) => ({ ...assignment, sortOrder: index }));
}
