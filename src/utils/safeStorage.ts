type StorageKind = "localStorage" | "sessionStorage";

function getItem(kind: StorageKind, key: string): string | null {
  try {
    return globalThis[kind].getItem(key);
  } catch {
    return null;
  }
}

function setItem(kind: StorageKind, key: string, value: string): void {
  try {
    globalThis[kind].setItem(key, value);
  } catch {
    // 隐私模式或禁用存储时仅放弃持久化，不影响当前页面状态。
  }
}

function removeItem(kind: StorageKind, key: string): void {
  try {
    globalThis[kind].removeItem(key);
  } catch {
    // 存储不可用时无需额外处理。
  }
}

export const safeLocalStorage = {
  getItem: (key: string) => getItem("localStorage", key),
  setItem: (key: string, value: string) => setItem("localStorage", key, value),
  removeItem: (key: string) => removeItem("localStorage", key),
};

export const safeSessionStorage = {
  getItem: (key: string) => getItem("sessionStorage", key),
  setItem: (key: string, value: string) =>
    setItem("sessionStorage", key, value),
  removeItem: (key: string) => removeItem("sessionStorage", key),
};
