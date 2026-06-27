import { LocalStorageAssignmentRepository } from "./infrastructure/LocalStorageAssignmentRepository.js";
import { LocalStorageBasicInfoRepository } from "./infrastructure/LocalStorageBasicInfoRepository.js";
import { LocalStorageStateRepository } from "./infrastructure/LocalStorageStateRepository.js";
import { LocalStorageTaskRepository } from "./infrastructure/LocalStorageTaskRepository.js";
import { LocalStorageTaskTimingRepository } from "./infrastructure/LocalStorageTaskTimingRepository.js";
import { App } from "./presentation/app.js";

const repositories = {
  tasks: new LocalStorageTaskRepository(),
  timings: new LocalStorageTaskTimingRepository(),
  assignments: new LocalStorageAssignmentRepository(),
  state: new LocalStorageStateRepository(),
  basicInfo: new LocalStorageBasicInfoRepository(),
};

new App(document.querySelector("#app"), repositories).start();
