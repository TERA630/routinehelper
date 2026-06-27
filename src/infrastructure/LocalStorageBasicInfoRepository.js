import { createBasicInfo } from "../domain/BasicInfo.js";
import { toPlainObject } from "./mappers.js";

const KEY = "todoApp.basicInfoByDate";

export class LocalStorageBasicInfoRepository {
  loadAll() {
    return toPlainObject(readJson(KEY, {}));
  }

  loadByDate(dateKey) {
    return createBasicInfo(this.loadAll()[dateKey]);
  }

  saveByDate(dateKey, basicInfo) {
    const all = this.loadAll();
    all[dateKey] = createBasicInfo(basicInfo);
    writeJson(KEY, all);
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
