export const __module: {
  getInstalledWidgets: jest.Mock<
    Promise<
      { kind: string; family: string; widthDp?: number; heightDp?: number }[]
    >,
    []
  >;
  suspendApp: jest.Mock<void, []>;
  isPinSupported?: jest.Mock<boolean, []>;
  requestPinWidget?: jest.Mock<Promise<boolean>, [string]>;
} = {
  getInstalledWidgets: jest.fn(
    async () =>
      [] as {
        kind: string;
        family: string;
        widthDp?: number;
        heightDp?: number;
      }[]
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
