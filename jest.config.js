/** @type {import('jest').Config} */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  testMatch: ["**/__tests__/**/*.test.ts", "**/__tests__/**/*.test.tsx"],
  transform: {
    // tsconfig.json sets jsx: "react-native", which *preserves* JSX in the
    // compiled output (Metro/Babel does the actual JSX transform at bundle
    // time). Jest has no such step, so .tsx test files need JSX compiled to
    // React.createElement calls here instead.
    "^.+\\.tsx$": ["ts-jest", { tsconfig: { jsx: "react" } }],
    "^.+\\.ts$": "ts-jest",
  },
  moduleNameMapper: {
    "^react-native$": "<rootDir>/__tests__/mocks/react-native.ts",
    "^expo-modules-core$": "<rootDir>/__tests__/mocks/expo-modules-core.ts",
  },
};
