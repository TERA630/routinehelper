import { toPlainArray } from "./mappers.js";

const KEY = "todoApp.taskTimings";

export class LocalStorageTaskTimingRepository {
  load() {
    return toPlainArray(readJson(KEY, []));
  }

  save(taskTimings) {
    writeJson(KEY, taskTimings);
  }
}

function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) ?? JSON.stringify(fallback));
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}
