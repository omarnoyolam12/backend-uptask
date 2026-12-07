import request from 'supertest';
import {
    clearTestMongo,
    connectTestMongo,
    disconnectTestMongo,
} from '../../../../helpers/mongo-memory';
import { createIntegrationTestApp } from '../../../../helpers/test-app';
import { TaskStatus } from '../../../../../src/domain/entities/task';

describe('TaskRoutes Integration (/api/projects/:projectId/tasks)', () => {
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

    const createUserAndLogin = async (name: string, username: string, email: string) => {
        const password = 'Password1!';
        await request(app).post('/api/auth/register').send({ name, username, email, password });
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
        const res = await request(app).get('/api/projects/proj-1/tasks');
        expect(res.status).toBe(401);
    });

    it('should create, list, filter by status, get, update, update status, and delete tasks with proper permissions', async () => {
        const manager = await createUserAndLogin('Manager', 'mgr1', 'mgr@example.com');
        const collab = await createUserAndLogin('Collab', 'col1', 'col@example.com');
        const stranger = await createUserAndLogin('Stranger', 'str1', 'str@example.com');

        const projRes = await request(app)
            .post('/api/projects')
            .set('Authorization', `Bearer ${manager.accessToken}`)
            .send({ name: 'UpTask', client: 'Acme' });
        const projectId = projRes.body.data.id as string;

        await request(app)
            .post(`/api/projects/${projectId}/collaborators`)
            .set('Authorization', `Bearer ${manager.accessToken}`)
            .send({ userId: collab.userId });

        // Collaborator cannot create task (403)
        const collabCreate = await request(app)
            .post(`/api/projects/${projectId}/tasks`)
            .set('Authorization', `Bearer ${collab.accessToken}`)
            .send({ name: 'No permitida' });
        expect(collabCreate.status).toBe(403);

        // Manager creates task -> 201 with status pending
        const createRes = await request(app)
            .post(`/api/projects/${projectId}/tasks`)
            .set('Authorization', `Bearer ${manager.accessToken}`)
            .send({ name: 'Diseñar DB', description: 'Esquema Mongo' });
        expect(createRes.status).toBe(201);
        expect(createRes.body.data.status).toBe(TaskStatus.PENDING);
        const taskId = createRes.body.data.id as string;

        // Stranger cannot list tasks (404)
        const strangerList = await request(app)
            .get(`/api/projects/${projectId}/tasks`)
            .set('Authorization', `Bearer ${stranger.accessToken}`);
        expect(strangerList.status).toBe(404);

        // Collaborator can list tasks & filter by status (400 on invalid status)
        const invalidFilter = await request(app)
            .get(`/api/projects/${projectId}/tasks?status=bad`)
            .set('Authorization', `Bearer ${collab.accessToken}`);
        expect(invalidFilter.status).toBe(400);

        const listRes = await request(app)
            .get(`/api/projects/${projectId}/tasks?status=pending`)
            .set('Authorization', `Bearer ${collab.accessToken}`);
        expect(listRes.status).toBe(200);
        expect(listRes.body.data).toHaveLength(1);

        // Member can get task detail
        const getRes = await request(app)
            .get(`/api/projects/${projectId}/tasks/${taskId}`)
            .set('Authorization', `Bearer ${collab.accessToken}`);
        expect(getRes.status).toBe(200);
        expect(getRes.body.data.id).toBe(taskId);

        // Collaborator cannot edit task (403), manager can (200)
        const collabEdit = await request(app)
            .put(`/api/projects/${projectId}/tasks/${taskId}`)
            .set('Authorization', `Bearer ${collab.accessToken}`)
            .send({ name: 'Editada' });
        expect(collabEdit.status).toBe(403);

        const managerEdit = await request(app)
            .put(`/api/projects/${projectId}/tasks/${taskId}`)
            .set('Authorization', `Bearer ${manager.accessToken}`)
            .send({ name: 'Diseñar DB v2' });
        expect(managerEdit.status).toBe(200);
        expect(managerEdit.body.data.name).toBe('Diseñar DB v2');

        // Collaborator can update task status (200)
        const statusRes = await request(app)
            .patch(`/api/projects/${projectId}/tasks/${taskId}/status`)
            .set('Authorization', `Bearer ${collab.accessToken}`)
            .send({ status: TaskStatus.IN_PROGRESS });
        expect(statusRes.status).toBe(200);
        expect(statusRes.body.data.status).toBe(TaskStatus.IN_PROGRESS);

        // Collaborator cannot delete task (403), manager can (200)
        const collabDel = await request(app)
            .delete(`/api/projects/${projectId}/tasks/${taskId}`)
            .set('Authorization', `Bearer ${collab.accessToken}`);
        expect(collabDel.status).toBe(403);

        const managerDel = await request(app)
            .delete(`/api/projects/${projectId}/tasks/${taskId}`)
            .set('Authorization', `Bearer ${manager.accessToken}`);
        expect(managerDel.status).toBe(200);
        expect(managerDel.body.data.id).toBe(taskId);
    });
});
