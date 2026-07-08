export const __module = {
  getInstalledWidgets: jest.fn(
    async () => [] as { kind: string; family: string }[]
  ),
  suspendApp: jest.fn(),
};

export let __throwOnRequire = false;
export function __setThrowOnRequire(value: boolean) {
  __throwOnRequire = value;
}

export function requireNativeModule<T>(_name: string): T {
  if (__throwOnRequire) throw new Error("bridge absent");
  return __module as T;
}
