export class UpdateCompletionUseCase {
  constructor(repositories) {
    this.repositories = repositories;
  }

  execute({ completionKey, completed }) {
    const states = this.repositories.state.loadCompletionStates();
    states[completionKey] = completed === true;
    this.repositories.state.saveCompletionStates(states);
  }
}
