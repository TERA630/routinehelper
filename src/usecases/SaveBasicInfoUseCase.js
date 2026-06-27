import { createBasicInfo } from "../domain/BasicInfo.js";

export class SaveBasicInfoUseCase {
  constructor(repositories) {
    this.repositories = repositories;
  }

  execute({ dateKey, basicInfo }) {
    this.repositories.basicInfo.saveByDate(dateKey, createBasicInfo(basicInfo));
  }
}
