import { toPlainArray } from "./mappers.js";

const KEY = "todoApp.taskAssignments";

export class LocalStorageAssignmentRepository {
  load() {
    return toPlainArray(readJson(KEY, []));
  }

  save(assignments) {
    writeJson(KEY, assignments);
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
