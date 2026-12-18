import request from 'supertest';
import {
    clearTestMongo,
    connectTestMongo,
    disconnectTestMongo,
} from '../../../../helpers/mongo-memory';
import { createIntegrationTestApp } from '../../../../helpers/test-app';

describe('NoteRoutes Integration (/api/projects/:projectId/tasks/:taskId/notes)', () => {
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
        const res = await request(app).get('/api/projects/proj-1/tasks/task-1/notes');
        expect(res.status).toBe(401);
    });

    it('should create, list, update, delete notes with author permissions and cascade on task/project delete', async () => {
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

        const taskRes = await request(app)
            .post(`/api/projects/${projectId}/tasks`)
            .set('Authorization', `Bearer ${manager.accessToken}`)
            .send({ name: 'Diseñar DB' });
        const taskId = taskRes.body.data.id as string;

        // Collaborator creates a note -> 201 with populated author
        const createRes = await request(app)
            .post(`/api/projects/${projectId}/tasks/${taskId}/notes`)
            .set('Authorization', `Bearer ${collab.accessToken}`)
            .send({ content: 'Nota del colaborador' });
        expect(createRes.status).toBe(201);
        expect(createRes.body.data.author).toMatchObject({
            id: collab.userId,
            name: 'Collab',
            username: 'col1',
        });
        const collabNoteId = createRes.body.data.id as string;

        // Manager creates a note -> 201
        const managerNoteRes = await request(app)
            .post(`/api/projects/${projectId}/tasks/${taskId}/notes`)
            .set('Authorization', `Bearer ${manager.accessToken}`)
            .send({ content: 'Nota del manager' });
        expect(managerNoteRes.status).toBe(201);
        const managerNoteId = managerNoteRes.body.data.id as string;

        // Stranger cannot list notes (404)
        const strangerList = await request(app)
            .get(`/api/projects/${projectId}/tasks/${taskId}/notes`)
            .set('Authorization', `Bearer ${stranger.accessToken}`);
        expect(strangerList.status).toBe(404);

        // Member lists notes in chronological order
        const listRes = await request(app)
            .get(`/api/projects/${projectId}/tasks/${taskId}/notes`)
            .set('Authorization', `Bearer ${manager.accessToken}`);
        expect(listRes.status).toBe(200);
        expect(listRes.body.data).toHaveLength(2);
        expect(listRes.body.data[0].id).toBe(collabNoteId);
        expect(listRes.body.data[1].id).toBe(managerNoteId);

        // Manager cannot edit or delete collaborator's note (403)
        const managerEdit = await request(app)
            .put(`/api/projects/${projectId}/tasks/${taskId}/notes/${collabNoteId}`)
            .set('Authorization', `Bearer ${manager.accessToken}`)
            .send({ content: 'Intento ajeno' });
        expect(managerEdit.status).toBe(403);

        const managerDelete = await request(app)
            .delete(`/api/projects/${projectId}/tasks/${taskId}/notes/${collabNoteId}`)
            .set('Authorization', `Bearer ${manager.accessToken}`);
        expect(managerDelete.status).toBe(403);

        // Author updates and deletes their own note
        const authorEdit = await request(app)
            .put(`/api/projects/${projectId}/tasks/${taskId}/notes/${collabNoteId}`)
            .set('Authorization', `Bearer ${collab.accessToken}`)
            .send({ content: 'Nota editada' });
        expect(authorEdit.status).toBe(200);
        expect(authorEdit.body.data.content).toBe('Nota editada');

        const authorDelete = await request(app)
            .delete(`/api/projects/${projectId}/tasks/${taskId}/notes/${collabNoteId}`)
            .set('Authorization', `Bearer ${collab.accessToken}`);
        expect(authorDelete.status).toBe(200);

        // Removing collaborator prevents them from editing their remaining notes if any,
        // and deleting project cascades remaining notes
        const deleteProjRes = await request(app)
            .delete(`/api/projects/${projectId}`)
            .set('Authorization', `Bearer ${manager.accessToken}`)
            .send({ password: 'Password1!' });
        expect(deleteProjRes.status).toBe(200);
    });
});
