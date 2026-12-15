import request from 'supertest';
import {
    clearTestMongo,
    connectTestMongo,
    disconnectTestMongo,
} from '../../../../helpers/mongo-memory';
import { createIntegrationTestApp } from '../../../../helpers/test-app';

describe('AuthRoutes Integration (/api/auth)', () => {
    const { app, emailSender } = createIntegrationTestApp();

    beforeAll(async () => {
        await connectTestMongo();
    });

    afterEach(async () => {
        await clearTestMongo();
        emailSender.sendConfirmationEmail.mockClear();
        emailSender.sendResendConfirmationEmail.mockClear();
        emailSender.sendPasswordResetEmail.mockClear();
    });

    afterAll(async () => {
        await disconnectTestMongo();
    });

    const userPayload = {
        name: 'Omar Noyola',
        username: 'omar_dev',
        email: 'omar@example.com',
        password: 'Password1!',
    };

    it('should complete full auth lifecycle: register -> resend -> confirm -> login -> refresh -> logout', async () => {
        // 1. Register
        const registerRes = await request(app).post('/api/auth/register').send(userPayload);
        expect(registerRes.status).toBe(200);
        expect(registerRes.body.success).toBe(true);
        expect(registerRes.body.status).toBe(201);
        expect(registerRes.body.data.email).toBe('omar@example.com');
        expect(registerRes.body.data.isConfirmed).toBe(false);
        expect(emailSender.sendConfirmationEmail).toHaveBeenCalledTimes(1);

        const firstCode = emailSender.sendConfirmationEmail.mock.calls[0][2];

        // 2. Login before confirmation must fail with 403
        const unconfirmedLoginRes = await request(app).post('/api/auth/login').send({
            email: userPayload.email,
            password: userPayload.password,
        });
        expect(unconfirmedLoginRes.status).toBe(403);

        // 3. Resend confirmation code (invalidates first code)
        const resendRes = await request(app)
            .post('/api/auth/resend-confirmation')
            .send({ email: userPayload.email });
        expect(resendRes.status).toBe(200);
        expect(emailSender.sendResendConfirmationEmail).toHaveBeenCalledTimes(1);
        const newCode = emailSender.sendResendConfirmationEmail.mock.calls[0][2];

        if (firstCode !== newCode) {
            const oldCodeRes = await request(app)
                .post('/api/auth/confirm-account')
                .send({ email: userPayload.email, code: firstCode });
            expect(oldCodeRes.status).toBe(400);
        }

        // 4. Confirm account with latest code
        const confirmRes = await request(app)
            .post('/api/auth/confirm-account')
            .send({ email: userPayload.email, code: newCode });
        expect(confirmRes.status).toBe(200);
        expect(confirmRes.body.message).toBe('Cuenta confirmada exitosamente');

        // 5. Login and receive accessToken + httpOnly refreshToken cookie
        const loginRes = await request(app).post('/api/auth/login').send({
            email: userPayload.email,
            password: userPayload.password,
        });
        expect(loginRes.status).toBe(200);
        expect(loginRes.body.data.accessToken).toEqual(expect.any(String));
        expect(loginRes.body.data.user.isConfirmed).toBe(true);

        const loginCookies = loginRes.headers['set-cookie'] as unknown as string[];
        expect(loginCookies).toBeDefined();
        const refreshCookie = loginCookies.find((c) => c.startsWith('refreshToken='));
        expect(refreshCookie).toBeDefined();

        // 6. Refresh session rotates cookie and issues new accessToken
        const refreshRes = await request(app)
            .post('/api/auth/refresh')
            .set('Cookie', refreshCookie!);
        expect(refreshRes.status).toBe(200);
        expect(refreshRes.body.data.accessToken).toEqual(expect.any(String));

        const rotatedCookies = refreshRes.headers['set-cookie'] as unknown as string[];
        const rotatedCookie = rotatedCookies.find((c) => c.startsWith('refreshToken='));
        expect(rotatedCookie).toBeDefined();
        expect(rotatedCookie).not.toBe(refreshCookie);

        // Old refresh token is now invalid (rotation)
        const reusedRes = await request(app)
            .post('/api/auth/refresh')
            .set('Cookie', refreshCookie!);
        expect(reusedRes.status).toBe(401);

        // 7. Logout revokes current refresh token and clears cookie
        const logoutRes = await request(app).post('/api/auth/logout').set('Cookie', rotatedCookie!);
        expect(logoutRes.status).toBe(200);
        expect(logoutRes.body.message).toBe('Sesión cerrada exitosamente');

        const afterLogoutRefresh = await request(app)
            .post('/api/auth/refresh')
            .set('Cookie', rotatedCookie!);
        expect(afterLogoutRefresh.status).toBe(401);
    });

    it('should reject duplicate registration and invalid credentials', async () => {
        await request(app).post('/api/auth/register').send(userPayload);

        const dupEmailRes = await request(app)
            .post('/api/auth/register')
            .send({ ...userPayload, username: 'other_user' });
        expect(dupEmailRes.status).toBe(400);

        const dupUsernameRes = await request(app)
            .post('/api/auth/register')
            .send({ ...userPayload, email: 'other@example.com' });
        expect(dupUsernameRes.status).toBe(400);

        const badLoginRes = await request(app)
            .post('/api/auth/login')
            .send({ email: userPayload.email, password: 'WrongPassword!' });
        expect(badLoginRes.status).toBe(401);

        const missingCookieRefresh = await request(app).post('/api/auth/refresh');
        expect(missingCookieRefresh.status).toBe(400);

        // Register with spaces around email should trim and succeed
        const trimmedRes = await request(app).post('/api/auth/register').send({
            name: 'Ana',
            username: 'ana_trimmed',
            email: '  ANA@EXAMPLE.COM  ',
            password: 'Password1!',
        });
        expect(trimmedRes.status).toBe(200);
        expect(trimmedRes.body.data.email).toBe('ana@example.com');
    });

    it('should complete forgot-password and reset-password flow and revoke active sessions', async () => {
        const { app: resetApp, emailSender: resetEmailSender } = createIntegrationTestApp();

        // Unregistered email still returns 200 without sending email
        const unknownRes = await request(resetApp)
            .post('/api/auth/forgot-password')
            .send({ email: 'unknown@example.com' });
        expect(unknownRes.status).toBe(200);
        expect(resetEmailSender.sendPasswordResetEmail).not.toHaveBeenCalled();

        // Register confirmed user and login to create an active refresh session
        await request(resetApp).post('/api/auth/register').send(userPayload);
        const confirmCode = resetEmailSender.sendConfirmationEmail.mock.calls[0][2];
        await request(resetApp)
            .post('/api/auth/confirm-account')
            .send({ email: userPayload.email, code: confirmCode });

        const loginRes = await request(resetApp).post('/api/auth/login').send({
            email: userPayload.email,
            password: userPayload.password,
        });
        const loginCookies = loginRes.headers['set-cookie'] as unknown as string[];
        const refreshCookie = loginCookies.find((c) => c.startsWith('refreshToken='));
        expect(refreshCookie).toBeDefined();

        // Request password reset
        const forgotRes = await request(resetApp)
            .post('/api/auth/forgot-password')
            .send({ email: userPayload.email });
        expect(forgotRes.status).toBe(200);
        expect(resetEmailSender.sendPasswordResetEmail).toHaveBeenCalledTimes(1);

        const resetCode = resetEmailSender.sendPasswordResetEmail.mock.calls[0][2];

        // Wrong code returns 400
        const wrongCode = resetCode === '000000' ? '111111' : '000000';
        const wrongResetRes = await request(resetApp).post('/api/auth/reset-password').send({
            email: userPayload.email,
            code: wrongCode,
            newPassword: 'NewPassword1!',
        });
        expect(wrongResetRes.status).toBe(400);

        // Valid code resets password and revokes refresh sessions
        const resetRes = await request(resetApp).post('/api/auth/reset-password').send({
            email: userPayload.email,
            code: resetCode,
            newPassword: 'NewPassword1!',
        });
        expect(resetRes.status).toBe(200);

        // Old refresh token is revoked
        const refreshAfterReset = await request(resetApp)
            .post('/api/auth/refresh')
            .set('Cookie', refreshCookie!);
        expect(refreshAfterReset.status).toBe(401);

        // Old password fails, new password succeeds
        const oldPassLogin = await request(resetApp).post('/api/auth/login').send({
            email: userPayload.email,
            password: userPayload.password,
        });
        expect(oldPassLogin.status).toBe(401);

        const newPassLogin = await request(resetApp).post('/api/auth/login').send({
            email: userPayload.email,
            password: 'NewPassword1!',
        });
        expect(newPassLogin.status).toBe(200);
    });
});
