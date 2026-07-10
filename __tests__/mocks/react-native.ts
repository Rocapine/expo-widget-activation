export const Platform = {
  OS: "ios" as string,
  __set(os: string) {
    Platform.OS = os;
  },
};

type Listener = (state: string) => void;
const listeners = new Set<Listener>();

export const AppState = {
  addEventListener: jest.fn((_type: string, listener: Listener) => {
    listeners.add(listener);
    return { remove: () => listeners.delete(listener) };
  }),
  __emit(state: string) {
    listeners.forEach((l) => l(state));
  },
  __reset() {
    listeners.clear();
    (AppState.addEventListener as jest.Mock).mockClear();
  },
};
