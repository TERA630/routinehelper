export function toPlainArray(value) {
  return Array.isArray(value) ? value : [];
}

export function toPlainObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}
