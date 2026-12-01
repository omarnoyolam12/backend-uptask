import type { Config } from 'jest';

const config: Config = {
    preset: 'ts-jest/presets/default-esm',
    testEnvironment: 'node',
    roots: ['<rootDir>/__test__'],
    testMatch: ['**/*.test.ts', '**/*.spec.ts'],
    extensionsToTreatAsEsm: ['.ts'],
    moduleNameMapper: {
        '^(\\.{1,2}/.*)\\.js$': '$1',
    },
    transform: {
        '^.+\\.tsx?$': [
            'ts-jest',
            {
                useESM: true,
                tsconfig: {
                    target: 'ES2022',
                    module: 'ESNext',
                    moduleResolution: 'bundler',
                    strict: true,
                    esModuleInterop: true,
                    skipLibCheck: true,
                },
            },
        ],
    },
    setupFiles: ['<rootDir>/__test__/setup-env.ts'],
    testTimeout: 30000,
    clearMocks: true,
    restoreMocks: true,
    collectCoverageFrom: [
        'src/**/*.ts',
        '!src/app.ts',
        '!src/**/index.ts',
    ],
    coverageDirectory: 'coverage',
};

export default config;
