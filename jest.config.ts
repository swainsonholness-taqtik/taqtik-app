module.exports = {
  preset: 'jest-expo',
  transformIgnorePatterns: ['node_modules/(?!(jest-)?|p-defer)'],
  setupFiles: ['<rootDir>/setup-jest.ts'],
  testEnvironment: 'node',
};
