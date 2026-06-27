import { normalizeProgress } from "../domain/CompletionService.js";

export class UpdateProgressUseCase {
  constructor(repositories) {
    this.repositories = repositories;
  }

  execute({ completionKey, progress, denominator }) {
    const states = this.repositories.state.loadProgressStates();
    states[completionKey] = normalizeProgress(progress, denominator);
    this.repositories.state.saveProgressStates(states);
  }
}
