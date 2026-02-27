module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['<rootDir>/src/__tests__/setup.ts'],
  testMatch: ['**/?(*.)+(test).[tj]s?(x)'],
  coverageThreshold: {
    global: {
      statements: 85,
      branches: 75,
      functions: 85,
      lines: 85,
    },
    './src/features/scoresheet/domain/buildPeriodEntries.ts': {
      statements: 95,
      branches: 88,
      functions: 100,
      lines: 95,
    },
    './src/features/matches/data/': {
      statements: 90,
      functions: 85,
      lines: 90,
    },
    './src/features/matches/presentation/hooks/': {
      statements: 100,
      branches: 100,
      functions: 100,
      lines: 100,
    },
    './src/state/useAppStore.ts': {
      statements: 88,
      branches: 100,
      functions: 60,
      lines: 89,
    },
  },
};
