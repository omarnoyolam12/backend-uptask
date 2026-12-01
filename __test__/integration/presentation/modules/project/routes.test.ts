import request from 'supertest';
import {
    clearTestMongo,
    connectTestMongo,
    disconnectTestMongo,
} from '../../../../helpers/mongo-memory';
import { createIntegrationTestApp } from '../../../../helpers/test-app';

describe('ProjectRoutes Integration (/api/projects)', () => {
    const { app, emailSender } = createIntegrationTestApp();

    beforeAll(async () => {
        await connectTestMongo();
    });

    afterEach(async () => {
        await clearTestMongo();
        emailSender.sendConfirmationEmail.mockClear();
    });

    afterAll(async () => {
        await disconnectTestMongo();
    });

    const createUserAndLogin = async (
        name: string,
        username: string,
        email: string,
        confirm = true,
    ) => {
        const password = 'Password1!';
        const reg = await request(app)
            .post('/api/auth/register')
            .send({ name, username, email, password });

        if (!confirm) {
            return { userId: reg.body.data.id as string, accessToken: '' };
        }

        const calls = emailSender.sendConfirmationEmail.mock.calls;
        const code = calls[calls.length - 1][2];
        await request(app).post('/api/auth/confirm-account').send({ email, code });
        const loginRes = await request(app).post('/api/auth/login').send({ email, password });
        return {
            userId: loginRes.body.data.user.id as string,
            accessToken: loginRes.body.data.accessToken as string,
        };
    };

    it('should require JWT authentication', async () => {
        const res = await request(app).get('/api/projects');
        expect(res.status).toBe(401);
    });

    it('should support full project CRUD and collaborator permissions lifecycle', async () => {
        const manager = await createUserAndLogin('Manager', 'mgr_one', 'mgr@example.com');
        const collab = await createUserAndLogin('Collab', 'col_one', 'col@example.com');
        const outsider = await createUserAndLogin('Outsider', 'out_one', 'out@example.com');
        const unconfirmed = await createUserAndLogin(
            'Unconfirmed',
            'unconf',
            'unconf@example.com',
            false,
        );

        // 1. Create project (and verify 400 on invalid payload)
        const invalidCreate = await request(app)
            .post('/api/projects')
            .set('Authorization', `Bearer ${manager.accessToken}`)
            .send({ name: '' });
        expect(invalidCreate.status).toBe(400);

        const createRes = await request(app)
            .post('/api/projects')
            .set('Authorization', `Bearer ${manager.accessToken}`)
            .send({ name: 'UpTask', client: 'Acme', description: 'Task App' });
        expect(createRes.status).toBe(201);
        const projectId = createRes.body.data.id as string;

        // 2. Manager sees project in list
        const mgrList = await request(app)
            .get('/api/projects')
            .set('Authorization', `Bearer ${manager.accessToken}`);
        expect(mgrList.status).toBe(200);
        expect(mgrList.body.data).toHaveLength(1);

        // 3. Add unconfirmed user fails with 400
        const addUnconfirmed = await request(app)
            .post(`/api/projects/${projectId}/collaborators`)
            .set('Authorization', `Bearer ${manager.accessToken}`)
            .send({ userId: unconfirmed.userId });
        expect(addUnconfirmed.status).toBe(400);

        // 4. Add confirmed collaborator succeeds
        const addCollab = await request(app)
            .post(`/api/projects/${projectId}/collaborators`)
            .set('Authorization', `Bearer ${manager.accessToken}`)
            .send({ userId: collab.userId });
        expect(addCollab.status).toBe(200);
        expect(addCollab.body.data.collaboratorIds).toEqual([collab.userId]);

        // 5. Collaborator can get project and view collaborators, outsider gets 404
        const collabGet = await request(app)
            .get(`/api/projects/${projectId}`)
            .set('Authorization', `Bearer ${collab.accessToken}`);
        expect(collabGet.status).toBe(200);

        const outsiderGet = await request(app)
            .get(`/api/projects/${projectId}`)
            .set('Authorization', `Bearer ${outsider.accessToken}`);
        expect(outsiderGet.status).toBe(404);

        const collabsRes = await request(app)
            .get(`/api/projects/${projectId}/collaborators`)
            .set('Authorization', `Bearer ${collab.accessToken}`);
        expect(collabsRes.status).toBe(200);
        expect(collabsRes.body.data).toHaveLength(2);

        // 6. Collaborator cannot update or delete project (403)
        const collabUpdate = await request(app)
            .put(`/api/projects/${projectId}`)
            .set('Authorization', `Bearer ${collab.accessToken}`)
            .send({ name: 'Hacked' });
        expect(collabUpdate.status).toBe(403);

        const collabDelete = await request(app)
            .delete(`/api/projects/${projectId}`)
            .set('Authorization', `Bearer ${collab.accessToken}`)
            .send({ password: 'Password1!' });
        expect(collabDelete.status).toBe(403);

        // 7. Manager updates project
        const mgrUpdate = await request(app)
            .put(`/api/projects/${projectId}`)
            .set('Authorization', `Bearer ${manager.accessToken}`)
            .send({ name: 'UpTask Pro' });
        expect(mgrUpdate.status).toBe(200);
        expect(mgrUpdate.body.data.name).toBe('UpTask Pro');

        // 8. Manager removes collaborator
        const removeCollab = await request(app)
            .delete(`/api/projects/${projectId}/collaborators/${collab.userId}`)
            .set('Authorization', `Bearer ${manager.accessToken}`);
        expect(removeCollab.status).toBe(200);
        expect(removeCollab.body.data.collaboratorIds).toEqual([]);

        // 9. Delete requires valid manager password
        const wrongPassDelete = await request(app)
            .delete(`/api/projects/${projectId}`)
            .set('Authorization', `Bearer ${manager.accessToken}`)
            .send({ password: 'WrongPassword!' });
        expect(wrongPassDelete.status).toBe(403);

        const validDelete = await request(app)
            .delete(`/api/projects/${projectId}`)
            .set('Authorization', `Bearer ${manager.accessToken}`)
            .send({ password: 'Password1!' });
        expect(validDelete.status).toBe(200);
    });
});
