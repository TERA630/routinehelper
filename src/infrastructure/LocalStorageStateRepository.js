import { toPlainObject } from "./mappers.js";

const COMPLETION_KEY = "todoApp.completionStates";
const PROGRESS_KEY = "todoApp.progressStates";
const META_KEY = "todoApp.meta";

export class LocalStorageStateRepository {
  loadCompletionStates() {
    return toPlainObject(readJson(COMPLETION_KEY, {}));
  }

  saveCompletionStates(states) {
    writeJson(COMPLETION_KEY, states);
  }

  loadProgressStates() {
    return toPlainObject(readJson(PROGRESS_KEY, {}));
  }

  saveProgressStates(states) {
    writeJson(PROGRESS_KEY, states);
  }

  loadMeta() {
    return toPlainObject(readJson(META_KEY, {}));
  }

  saveMeta(meta) {
    writeJson(META_KEY, meta);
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
