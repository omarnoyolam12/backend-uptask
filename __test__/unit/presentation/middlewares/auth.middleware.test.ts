import { jest } from '@jest/globals';
import { NextFunction, Request, Response } from 'express';
import { AuthMiddleware } from '../../../../src/presentation/middlewares/auth.middleware';
import { createMockTokenSigner } from '../../../helpers/mocks';

const createMockRes = () => {
    const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
    };
    return res as unknown as Response & { status: jest.Mock; json: jest.Mock };
};

describe('AuthMiddleware', () => {
    it('should return 401 when Authorization header is missing', async () => {
        const signer = createMockTokenSigner();
        const middleware = new AuthMiddleware(signer);
        const req = { header: jest.fn().mockReturnValue(undefined) } as unknown as Request;
        const res = createMockRes();
        const next = jest.fn() as NextFunction;

        await middleware.validateJWT(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ error: 'Token no proporcionado' });
        expect(next).not.toHaveBeenCalled();
    });

    it.each(['Basic token', 'Bearer', 'Bearer a b'])(
        'should return 401 for malformed Authorization header: %s',
        async (headerValue) => {
            const signer = createMockTokenSigner();
            const middleware = new AuthMiddleware(signer);
            const req = { header: jest.fn().mockReturnValue(headerValue) } as unknown as Request;
            const res = createMockRes();
            const next = jest.fn() as NextFunction;

            await middleware.validateJWT(req, res, next);

            expect(res.status).toHaveBeenCalledWith(401);
            expect(res.json).toHaveBeenCalledWith({ error: 'Formato de autorización inválido' });
            expect(next).not.toHaveBeenCalled();
        },
    );

    it('should return 401 when token verification returns null', async () => {
        const signer = createMockTokenSigner();
        signer.verify.mockResolvedValue(null);
        const middleware = new AuthMiddleware(signer);
        const req = {
            header: jest.fn().mockReturnValue('Bearer invalid-token'),
        } as unknown as Request;
        const res = createMockRes();
        const next = jest.fn() as NextFunction;

        await middleware.validateJWT(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ error: 'Token inválido o expirado' });
        expect(next).not.toHaveBeenCalled();
    });

    it('should attach userId to req and call next when token is valid', async () => {
        const signer = createMockTokenSigner();
        signer.verify.mockResolvedValue({ userId: 'user-123' });
        const middleware = new AuthMiddleware(signer);
        const req = {
            header: jest.fn().mockReturnValue('Bearer valid-token'),
        } as unknown as Request;
        const res = createMockRes();
        const next = jest.fn() as NextFunction;

        await middleware.validateJWT(req, res, next);

        expect(req.userId).toBe('user-123');
        expect(next).toHaveBeenCalledTimes(1);
    });

    it('should delegate unexpected errors from verify to handleError', async () => {
        const signer = createMockTokenSigner();
        signer.verify.mockRejectedValue(new Error('Signer failure'));
        jest.spyOn(console, 'error').mockImplementation(() => {});
        const middleware = new AuthMiddleware(signer);
        const req = {
            header: jest.fn().mockReturnValue('Bearer valid-token'),
        } as unknown as Request;
        const res = createMockRes();
        const next = jest.fn() as NextFunction;

        await middleware.validateJWT(req, res, next);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({ error: 'Internal server error - check logs' });
    });
});
