import { createTaskTiming, isOverlappingTiming } from "../domain/TaskTiming.js";

export class CreateTaskTimingUseCase {
  constructor(repositories) {
    this.repositories = repositories;
  }

  execute(input) {
    const timings = this.repositories.timings.load();
    const timing = createTaskTiming(input);
    if (isOverlappingTiming(timing, timings)) {
      throw new Error("同じ曜日の時間帯が重複しています");
    }
    this.repositories.timings.save(timings.concat(timing));
    return timing;
  }
}
