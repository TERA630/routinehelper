export class UpdateTaskUseCase {
  constructor(repositories) {
    this.repositories = repositories;
  }

  execute(taskId, patch) {
    const tasks = this.repositories.tasks.load();
    this.repositories.tasks.save(tasks.map((task) => (task.taskId === taskId ? { ...task, ...patch, taskId } : task)));
  }
}
