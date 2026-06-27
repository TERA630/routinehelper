import { toPlainArray } from "./mappers.js";

const KEY = "todoApp.tasks";

export class LocalStorageTaskRepository {
  load() {
    return toPlainArray(readJson(KEY, []));
  }

  save(tasks) {
    writeJson(KEY, tasks);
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
