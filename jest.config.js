/** @type {import('jest').Config} */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  testMatch: ["**/__tests__/**/*.test.ts", "**/__tests__/**/*.test.tsx"],
  // A single transform entry for both .ts and .tsx: ts-jest caches its
  // TypeScript ConfigSet keyed only by the Jest config object (not by the
  // per-pattern transformer options), so splitting this into separate
  // ".ts$"/".tsx$" patterns causes whichever file Jest compiles first to
  // silently pick its transformer options for *all* patterns for the rest
  // of the run. tsconfig.json's "jsx": "react-jsx" (automatic runtime)
  // applies here.
  transform: {
    "^.+\\.tsx?$": "ts-jest",
  },
  moduleNameMapper: {
    "^react-native$": "<rootDir>/__tests__/mocks/react-native.ts",
    "^expo-modules-core$": "<rootDir>/__tests__/mocks/expo-modules-core.ts",
    "^expo$": "<rootDir>/__tests__/mocks/expo.ts",
    "^expo-video$": "<rootDir>/__tests__/mocks/expo-video.ts",
  },
};
