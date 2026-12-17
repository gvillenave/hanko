/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  testEnvironment: "jsdom",
  testEnvironmentOptions: {
    customExportConditions: ["node", "node-addons"],
  },
  testMatch: ["<rootDir>/test/**/*.spec.tsx"],
  transform: {
    "^.+\\.tsx?$": [
      "ts-jest",
      {
        tsconfig: {
          module: "commonjs",
          jsx: "react-jsx",
          jsxImportSource: "preact",
          esModuleInterop: true,
        },
      },
    ],
  },
  moduleNameMapper: {
    "\\.sass$": "<rootDir>/test/styleMock.cjs",
    "^@teamhanko/hanko-frontend-sdk$": "<rootDir>/../frontend-sdk/src/index.ts",
  },
};
