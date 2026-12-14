import express from 'express';
import request from 'supertest';
import {
    RATE_LIMIT_CONFIGS,
    createAuthRateLimiters,
    createRateLimiter,
    createUserRateLimiters,
} from '../../../../src/presentation/middlewares/rate-limit.middleware';

describe('rate-limit.middleware', () => {
    it('should allow requests within limit and return 429 with clear error message when exceeded', async () => {
        const app = express();
        const limiter = createRateLimiter({
            windowMs: 60_000,
            limit: 3,
            errorMessage: 'Límite excedido para pruebas',
        });

        app.get('/test', limiter, (_req, res) => {
            res.status(200).json({ ok: true });
        });

        for (let i = 0; i < 3; i++) {
            const res = await request(app).get('/test');
            expect(res.status).toBe(200);
            expect(res.body).toEqual({ ok: true });
        }

        const blocked = await request(app).get('/test');
        expect(blocked.status).toBe(429);
        expect(blocked.body).toEqual({ error: 'Límite excedido para pruebas' });
        expect(blocked.headers['ratelimit']).toBeDefined();
    });

    it('should define distinct limits for each protected route', () => {
        const limits = [
            RATE_LIMIT_CONFIGS.login.limit,
            RATE_LIMIT_CONFIGS.refresh.limit,
            RATE_LIMIT_CONFIGS.confirmAccount.limit,
            RATE_LIMIT_CONFIGS.resendConfirmation.limit,
            RATE_LIMIT_CONFIGS.userSearch.limit,
        ];

        expect(new Set(limits).size).toBe(limits.length);
    });

    it('should create independent limiter instances per factory call', async () => {
        const appA = express();
        const appB = express();

        const { resendConfirmationLimiter: limiterA } = createAuthRateLimiters();
        const { resendConfirmationLimiter: limiterB } = createAuthRateLimiters();

        appA.post('/resend', limiterA, (_req, res) => res.status(200).json({ ok: true }));
        appB.post('/resend', limiterB, (_req, res) => res.status(200).json({ ok: true }));

        for (let i = 0; i < RATE_LIMIT_CONFIGS.resendConfirmation.limit; i++) {
            const res = await request(appA).post('/resend');
            expect(res.status).toBe(200);
        }

        const blockedA = await request(appA).post('/resend');
        expect(blockedA.status).toBe(429);

        const unaffectedB = await request(appB).post('/resend');
        expect(unaffectedB.status).toBe(200);
    });

    it('should expose user search limiter with its configured message', async () => {
        const app = express();
        const { searchUsersLimiter } = createUserRateLimiters();

        app.get('/search', searchUsersLimiter, (_req, res) => res.status(200).json({ ok: true }));

        for (let i = 0; i < RATE_LIMIT_CONFIGS.userSearch.limit; i++) {
            const res = await request(app).get('/search');
            expect(res.status).toBe(200);
        }

        const blocked = await request(app).get('/search');
        expect(blocked.status).toBe(429);
        expect(blocked.body).toEqual({ error: RATE_LIMIT_CONFIGS.userSearch.errorMessage });
    });
});
