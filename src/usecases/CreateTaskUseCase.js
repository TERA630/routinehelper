import { createTask } from "../domain/Task.js";

export class CreateTaskUseCase {
  constructor(repositories) {
    this.repositories = repositories;
  }

  execute(input) {
    const tasks = this.repositories.tasks.load();
    const task = createTask(input);
    this.repositories.tasks.save(tasks.concat(task));
    return task;
  }
}
