import { jest } from '@jest/globals';

describe('envs', () => {
    const originalEnv = { ...process.env };

    beforeEach(() => {
        jest.resetModules();
        process.env = { ...originalEnv };
    });

    afterAll(() => {
        process.env = originalEnv;
    });

    it('should parse environment variables and strip trailing slashes from FRONTEND_URL', async () => {
        process.env.PORT = '4000';
        process.env.NODE_ENV = 'test';
        process.env.MONGO_URL = 'mongodb://localhost:27017/test';
        process.env.MONGO_DBNAME = 'test_db';
        process.env.JWT_SECRET = 'secret';
        process.env.EMAIL_API_KEY = 're_key';
        process.env.FRONTEND_URL = 'http://localhost:5173///';

        const { envs } = await import('../../../src/config/envs');

        expect(envs).toEqual({
            PORT: 4000,
            NODE_ENV: 'test',
            MONGO_URL: 'mongodb://localhost:27017/test',
            MONGO_DBNAME: 'test_db',
            JWT_SECRET: 'secret',
            EMAIL_API_KEY: 're_key',
            FRONTEND_URL: 'http://localhost:5173',
        });
    });

    it('should throw when a required environment variable is empty or invalid', async () => {
        process.env.JWT_SECRET = '';

        await expect(import('../../../src/config/envs')).rejects.toThrow();
    });
});
