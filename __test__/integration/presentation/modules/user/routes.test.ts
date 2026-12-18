import request from 'supertest';
import {
    clearTestMongo,
    connectTestMongo,
    disconnectTestMongo,
} from '../../../../helpers/mongo-memory';
import { createIntegrationTestApp } from '../../../../helpers/test-app';

describe('UserRoutes Integration (/api/users)', () => {
    let app: ReturnType<typeof createIntegrationTestApp>['app'];
    let emailSender: ReturnType<typeof createIntegrationTestApp>['emailSender'];

    beforeAll(async () => {
        await connectTestMongo();
    });

    beforeEach(() => {
        ({ app, emailSender } = createIntegrationTestApp());
    });

    afterEach(async () => {
        await clearTestMongo();
        emailSender.sendConfirmationEmail.mockClear();
    });

    afterAll(async () => {
        await disconnectTestMongo();
    });

    const registerConfirmAndLogin = async (
        name: string,
        username: string,
        email: string,
        password = 'Password1!',
    ) => {
        await request(app).post('/api/auth/register').send({ name, username, email, password });
        const calls = emailSender.sendConfirmationEmail.mock.calls;
        const code = calls[calls.length - 1][2];
        await request(app).post('/api/auth/confirm-account').send({ email, code });
        const loginRes = await request(app).post('/api/auth/login').send({ email, password });
        const cookies = loginRes.headers['set-cookie'] as unknown as string[];
        return {
            accessToken: loginRes.body.data.accessToken as string,
            user: loginRes.body.data.user as { id: string; email: string; username: string },
            refreshCookie: cookies.find((c) => c.startsWith('refreshToken='))!,
        };
    };

    it('should require JWT authentication for user endpoints', async () => {
        const res = await request(app).get('/api/users/me');
        expect(res.status).toBe(401);
    });

    it('should get and update authenticated user profile', async () => {
        const { accessToken, user } = await registerConfirmAndLogin(
            'Omar Noyola',
            'omar_dev',
            'omar@example.com',
        );

        const meRes = await request(app)
            .get('/api/users/me')
            .set('Authorization', `Bearer ${accessToken}`);
        expect(meRes.status).toBe(200);
        expect(meRes.body.data.id).toBe(user.id);

        const invalidUpdate = await request(app)
            .put('/api/users/me')
            .set('Authorization', `Bearer ${accessToken}`)
            .send({ values: {} });
        expect(invalidUpdate.status).toBe(400);

        const updateNameRes = await request(app)
            .put('/api/users/me')
            .set('Authorization', `Bearer ${accessToken}`)
            .send({ values: { name: 'Omar Updated', username: 'omar_new' } });
        expect(updateNameRes.status).toBe(200);
        expect(updateNameRes.body.data.name).toBe('Omar Updated');
        expect(updateNameRes.body.data.username).toBe('omar_new');

        const updateEmailRes = await request(app)
            .put('/api/users/me')
            .set('Authorization', `Bearer ${accessToken}`)
            .send({
                values: { email: 'omar.new@example.com' },
                currentPassword: 'Password1!',
            });
        expect(updateEmailRes.status).toBe(200);
        expect(updateEmailRes.body.data.email).toBe('omar.new@example.com');
    });

    it('should search other users by username or email and exclude requester', async () => {
        const user1 = await registerConfirmAndLogin('Omar', 'omar_dev', 'omar@example.com');
        const user2 = await registerConfirmAndLogin('Ana', 'ana_dev', 'ana@example.com');

        const byUsername = await request(app)
            .get('/api/users/search/ana_dev')
            .set('Authorization', `Bearer ${user1.accessToken}`);
        expect(byUsername.status).toBe(200);
        expect(byUsername.body.data.id).toBe(user2.user.id);

        const byEmail = await request(app)
            .get('/api/users/search/ana@example.com')
            .set('Authorization', `Bearer ${user1.accessToken}`);
        expect(byEmail.status).toBe(200);
        expect(byEmail.body.data.id).toBe(user2.user.id);

        const selfSearch = await request(app)
            .get('/api/users/search/omar_dev')
            .set('Authorization', `Bearer ${user1.accessToken}`);
        expect(selfSearch.status).toBe(404);
    });

    it('should change password, revoke existing refresh tokens, and allow login with new password', async () => {
        const { accessToken, refreshCookie } = await registerConfirmAndLogin(
            'Omar',
            'omar_dev',
            'omar@example.com',
            'Password1!',
        );

        const changeRes = await request(app)
            .put('/api/users/me/password')
            .set('Authorization', `Bearer ${accessToken}`)
            .send({
                currentPassword: 'Password1!',
                newPassword: 'NewPassword2@',
            });
        expect(changeRes.status).toBe(200);
        expect(changeRes.body.data.accessToken).toEqual(expect.any(String));

        // Previous refresh token was revoked
        const oldRefreshRes = await request(app)
            .post('/api/auth/refresh')
            .set('Cookie', refreshCookie);
        expect(oldRefreshRes.status).toBe(401);

        // New cookie issued works
        const newCookies = changeRes.headers['set-cookie'] as unknown as string[];
        const newCookie = newCookies.find((c) => c.startsWith('refreshToken='))!;
        const newRefreshRes = await request(app).post('/api/auth/refresh').set('Cookie', newCookie);
        expect(newRefreshRes.status).toBe(200);

        // Old password fails, new password succeeds
        const oldLogin = await request(app)
            .post('/api/auth/login')
            .send({ email: 'omar@example.com', password: 'Password1!' });
        expect(oldLogin.status).toBe(401);

        const newLogin = await request(app)
            .post('/api/auth/login')
            .send({ email: 'omar@example.com', password: 'NewPassword2@' });
        expect(newLogin.status).toBe(200);
    });
});
