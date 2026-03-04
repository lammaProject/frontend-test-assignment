/** @type {import('jest').Config} */
const config = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^uuid$': '<rootDir>/src/__mocks__/uuid.js',
    '^wagmi$': '<rootDir>/src/__mocks__/wagmi.js',
    '^wagmi/connectors$': '<rootDir>/src/__mocks__/wagmi-connectors.js',
    '^@tanstack/react-query$': '<rootDir>/src/__mocks__/@tanstack/react-query.js',
    '^next-auth/react$': '<rootDir>/src/__mocks__/next-auth-react.js',
  },
  transform: {
    '^.+\\.(ts|tsx)$': [
      'ts-jest',
      {
        tsconfig: {
          jsx: 'react-jsx',
        },
      },
    ],
  },
  testMatch: ['**/__tests__/**/*.test.{ts,tsx}'],
  setupFilesAfterEnv: ['@testing-library/jest-dom'],
};

module.exports = config;
