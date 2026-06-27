import { INITIAL_DATA_VERSION, createInitialAssignments, createInitialTaskTimings, createInitialTasks } from "../infrastructure/initialData.js";

export class InitializeAppUseCase {
  constructor(repositories) {
    this.repositories = repositories;
  }

  execute() {
    const meta = this.repositories.state.loadMeta();
    if ((meta.initializedVersion ?? 0) >= INITIAL_DATA_VERSION) {
      return;
    }

    const tasks = this.repositories.tasks.load();
    const timings = this.repositories.timings.load();
    const assignments = this.repositories.assignments.load();

    const initialTasks = createInitialTasks();
    const initialTimings = createInitialTaskTimings();
    const mergedTasks = mergeById(tasks, initialTasks, "taskId");
    const mergedTimings = mergeById(timings, initialTimings, "taskTimingId");
    const initialAssignments = assignments.length > 0 ? [] : createInitialAssignments(initialTasks, initialTimings);

    this.repositories.tasks.save(mergedTasks);
    this.repositories.timings.save(mergedTimings);
    this.repositories.assignments.save(assignments.concat(initialAssignments));
    this.repositories.state.saveMeta({ ...meta, initializedVersion: INITIAL_DATA_VERSION });
  }
}

function mergeById(current, additions, idKey) {
  const ids = new Set(current.map((item) => item[idKey]));
  return current.concat(additions.filter((item) => !ids.has(item[idKey])));
}
