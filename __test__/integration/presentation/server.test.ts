import { jest } from '@jest/globals';
import request from 'supertest';
import { Server } from '../../../src/presentation/server';
import { AppRoutes } from '../../../src/presentation/routes';

describe('Server & AppRoutes Integration', () => {
    let server: Server;

    beforeAll(async () => {
        jest.spyOn(console, 'log').mockImplementation(() => {});
        server = new Server({
            port: 0,
            routes: AppRoutes.routes,
            allowedOrigins: ['http://localhost:5173/'],
        });
        await server.start();
    });

    afterAll(() => {
        server.close();
    });

    it('should allow requests from configured CORS origin and strip trailing slash', async () => {
        const res = await request(server.app)
            .get('/api/projects')
            .set('Origin', 'http://localhost:5173');

        expect(res.status).toBe(401);
        expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
        expect(res.headers['access-control-allow-credentials']).toBe('true');
    });

    it('should reject requests from disallowed CORS origins', async () => {
        const res = await request(server.app)
            .get('/api/projects')
            .set('Origin', 'https://evil.example.com');

        expect(res.status).toBe(500);
        expect(res.headers['access-control-allow-origin']).toBeUndefined();
    });

    it('should mount auth routes under /api/auth and validate JSON bodies', async () => {
        const res = await request(server.app)
            .post('/api/auth/login')
            .send({ email: 'invalid-email', password: '' });

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ error: 'El email no tiene un formato válido' });
    });

    it('should configure trust proxy to 1 for real client IP behind reverse proxy', () => {
        expect(server.app.get('trust proxy')).toBe(1);
    });
});
