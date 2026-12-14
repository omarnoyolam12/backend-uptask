import request from 'supertest';
import { clearTestMongo, connectTestMongo, disconnectTestMongo } from '../../helpers/mongo-memory';
import { createIntegrationTestApp } from '../../helpers/test-app';
import { RATE_LIMIT_CONFIGS } from '../../../src/presentation/middlewares/rate-limit.middleware';

describe('Rate Limiting Integration', () => {
    beforeAll(async () => {
        await connectTestMongo();
    });

    afterEach(async () => {
        await clearTestMongo();
    });

    afterAll(async () => {
        await disconnectTestMongo();
    });

    it('should allow normal login requests and return 429 when login limit is exceeded', async () => {
        const { app, emailSender } = createIntegrationTestApp();

        await request(app).post('/api/auth/register').send({
            name: 'Omar',
            username: 'omar_dev',
            email: 'omar@example.com',
            password: 'Password1!',
        });
        const code = emailSender.sendConfirmationEmail.mock.calls[0][2];
        await request(app)
            .post('/api/auth/confirm-account')
            .send({ email: 'omar@example.com', code });

        for (let i = 0; i < RATE_LIMIT_CONFIGS.login.limit; i++) {
            const res = await request(app).post('/api/auth/login').send({
                email: 'omar@example.com',
                password: 'Password1!',
            });
            expect(res.status).toBe(200);
        }

        const blocked = await request(app).post('/api/auth/login').send({
            email: 'omar@example.com',
            password: 'Password1!',
        });
        expect(blocked.status).toBe(429);
        expect(blocked.body).toEqual({ error: RATE_LIMIT_CONFIGS.login.errorMessage });
    });

    it('should allow normal refresh requests and return 429 when refresh limit is exceeded', async () => {
        const { app } = createIntegrationTestApp();

        for (let i = 0; i < RATE_LIMIT_CONFIGS.refresh.limit; i++) {
            const res = await request(app).post('/api/auth/refresh');
            expect(res.status).toBe(400);
        }

        const blocked = await request(app).post('/api/auth/refresh');
        expect(blocked.status).toBe(429);
        expect(blocked.body).toEqual({ error: RATE_LIMIT_CONFIGS.refresh.errorMessage });
    });

    it('should allow normal confirm-account requests and return 429 when limit is exceeded', async () => {
        const { app } = createIntegrationTestApp();

        for (let i = 0; i < RATE_LIMIT_CONFIGS.confirmAccount.limit; i++) {
            const res = await request(app)
                .post('/api/auth/confirm-account')
                .send({ email: 'omar@example.com', code: '123456' });
            expect(res.status).toBe(404);
        }

        const blocked = await request(app)
            .post('/api/auth/confirm-account')
            .send({ email: 'omar@example.com', code: '123456' });
        expect(blocked.status).toBe(429);
        expect(blocked.body).toEqual({ error: RATE_LIMIT_CONFIGS.confirmAccount.errorMessage });
    });

    it('should allow normal resend-confirmation requests and return 429 when limit is exceeded', async () => {
        const { app } = createIntegrationTestApp();

        await request(app).post('/api/auth/register').send({
            name: 'Omar',
            username: 'omar_dev',
            email: 'omar@example.com',
            password: 'Password1!',
        });

        for (let i = 0; i < RATE_LIMIT_CONFIGS.resendConfirmation.limit; i++) {
            const res = await request(app)
                .post('/api/auth/resend-confirmation')
                .send({ email: 'omar@example.com' });
            expect(res.status).toBe(200);
        }

        const blocked = await request(app)
            .post('/api/auth/resend-confirmation')
            .send({ email: 'omar@example.com' });
        expect(blocked.status).toBe(429);
        expect(blocked.body).toEqual({
            error: RATE_LIMIT_CONFIGS.resendConfirmation.errorMessage,
        });
    });

    it('should allow normal users/search requests and return 429 when limit is exceeded without affecting other user routes', async () => {
        const { app, emailSender } = createIntegrationTestApp();

        await request(app).post('/api/auth/register').send({
            name: 'Omar',
            username: 'omar_dev',
            email: 'omar@example.com',
            password: 'Password1!',
        });
        await request(app).post('/api/auth/register').send({
            name: 'Ana',
            username: 'ana_dev',
            email: 'ana@example.com',
            password: 'Password1!',
        });

        const omarCode = emailSender.sendConfirmationEmail.mock.calls[0][2];
        await request(app)
            .post('/api/auth/confirm-account')
            .send({ email: 'omar@example.com', code: omarCode });

        const loginRes = await request(app).post('/api/auth/login').send({
            email: 'omar@example.com',
            password: 'Password1!',
        });
        const accessToken = loginRes.body.data.accessToken as string;

        for (let i = 0; i < RATE_LIMIT_CONFIGS.userSearch.limit; i++) {
            const res = await request(app)
                .get('/api/users/search/ana_dev')
                .set('Authorization', `Bearer ${accessToken}`);
            expect(res.status).toBe(200);
        }

        const blocked = await request(app)
            .get('/api/users/search/ana_dev')
            .set('Authorization', `Bearer ${accessToken}`);
        expect(blocked.status).toBe(429);
        expect(blocked.body).toEqual({ error: RATE_LIMIT_CONFIGS.userSearch.errorMessage });

        const profileRes = await request(app)
            .get('/api/users/me')
            .set('Authorization', `Bearer ${accessToken}`);
        expect(profileRes.status).toBe(200);
    });

    it('should rate limit per client IP using X-Forwarded-For when trust proxy is enabled', async () => {
        const { app } = createIntegrationTestApp();

        for (let i = 0; i < RATE_LIMIT_CONFIGS.resendConfirmation.limit; i++) {
            const res = await request(app)
                .post('/api/auth/resend-confirmation')
                .set('X-Forwarded-For', '203.0.113.10')
                .send({ email: 'omar@example.com' });
            expect(res.status).toBe(200);
        }

        const blockedClientA = await request(app)
            .post('/api/auth/resend-confirmation')
            .set('X-Forwarded-For', '203.0.113.10')
            .send({ email: 'omar@example.com' });
        expect(blockedClientA.status).toBe(429);

        const allowedClientB = await request(app)
            .post('/api/auth/resend-confirmation')
            .set('X-Forwarded-For', '203.0.113.11')
            .send({ email: 'omar@example.com' });
        expect(allowedClientB.status).toBe(200);
    });
});
