/** @type {import('jest').Config} */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  testMatch: ["**/__tests__/**/*.test.ts"],
  moduleNameMapper: {
    "^react-native$": "<rootDir>/__tests__/mocks/react-native.ts",
    "^expo-modules-core$": "<rootDir>/__tests__/mocks/expo-modules-core.ts",
  },
};
