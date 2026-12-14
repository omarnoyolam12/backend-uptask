import { CustomError } from '../../../../src/domain/errors/custom.error';

describe('CustomError', () => {
    it('should create a 400 badRequest error', () => {
        const error = CustomError.badRequest('Datos inválidos');
        expect(error).toBeInstanceOf(Error);
        expect(error).toBeInstanceOf(CustomError);
        expect(error.statusCode).toBe(400);
        expect(error.message).toBe('Datos inválidos');
    });

    it('should create a 401 unauthorized error', () => {
        const error = CustomError.unauthorized('No autorizado');
        expect(error.statusCode).toBe(401);
        expect(error.message).toBe('No autorizado');
    });

    it('should create a 403 forbidden error', () => {
        const error = CustomError.forbidden('Acceso denegado');
        expect(error.statusCode).toBe(403);
        expect(error.message).toBe('Acceso denegado');
    });

    it('should create a 404 notFound error', () => {
        const error = CustomError.notFound('No encontrado');
        expect(error.statusCode).toBe(404);
        expect(error.message).toBe('No encontrado');
    });

    it('should create a 409 conflict error', () => {
        const error = CustomError.conflict('Conflicto');
        expect(error.statusCode).toBe(409);
        expect(error.message).toBe('Conflicto');
    });

    it('should create a 429 tooManyRequests error', () => {
        const error = CustomError.tooManyRequests('Demasiadas peticiones');
        expect(error.statusCode).toBe(429);
        expect(error.message).toBe('Demasiadas peticiones');
    });

    it('should create a 500 internalServer error', () => {
        const error = CustomError.internalServer('Error interno');
        expect(error.statusCode).toBe(500);
        expect(error.message).toBe('Error interno');
    });
});
