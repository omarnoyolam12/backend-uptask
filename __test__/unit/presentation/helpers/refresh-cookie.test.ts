import { jest } from '@jest/globals';

describe('refresh-cookie helper', () => {
    const originalEnv = { ...process.env };

    beforeEach(() => {
        jest.resetModules();
        process.env = { ...originalEnv };
    });

    afterAll(() => {
        process.env = originalEnv;
    });

    it('should configure lax non-secure cookie outside production', async () => {
        process.env.NODE_ENV = 'test';
        const { REFRESH_TOKEN_COOKIE_NAME, refreshTokenCookieOptions } = await import(
            '../../../../src/presentation/helpers/refresh-cookie'
        );

        expect(REFRESH_TOKEN_COOKIE_NAME).toBe('refreshToken');
        expect(refreshTokenCookieOptions).toEqual({
            httpOnly: true,
            secure: false,
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: '/api/auth',
        });
    });

    it('should configure secure none cookie in production', async () => {
        process.env.NODE_ENV = 'production';
        const { refreshTokenCookieOptions } = await import(
            '../../../../src/presentation/helpers/refresh-cookie'
        );

        expect(refreshTokenCookieOptions.secure).toBe(true);
        expect(refreshTokenCookieOptions.sameSite).toBe('none');
    });
});
