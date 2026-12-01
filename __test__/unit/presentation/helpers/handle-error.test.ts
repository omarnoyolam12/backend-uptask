import { jest } from '@jest/globals';
import { Response } from 'express';
import { Error as MongooseError } from 'mongoose';
import { handleError } from '../../../../src/presentation/helpers/handle-error';
import { CustomError } from '../../../../src/domain/errors/custom.error';

const createMockResponse = () => {
    const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
    };
    return res as unknown as Response & {
        status: jest.Mock;
        json: jest.Mock;
    };
};

describe('handleError', () => {
    it('should respond 400 when error is a validation string', () => {
        const res = createMockResponse();
        handleError(res, 'El nombre es requerido');

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ error: 'El nombre es requerido' });
    });

    it('should respond with CustomError statusCode and message', () => {
        const res = createMockResponse();
        handleError(res, CustomError.notFound('Proyecto no encontrado'));

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ error: 'Proyecto no encontrado' });
    });

    it('should respond 400 for Mongoose CastError', () => {
        const res = createMockResponse();
        const castError = new MongooseError.CastError('ObjectId', 'bad-id', '_id');
        handleError(res, castError);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ error: 'Invalid ID format' });
    });

    it('should respond 409 for Mongo duplicate key error code 11000', () => {
        const res = createMockResponse();
        handleError(res, { code: 11000 });

        expect(res.status).toHaveBeenCalledWith(409);
        expect(res.json).toHaveBeenCalledWith({ error: 'Resource already exists' });
    });

    it('should log and respond 500 for unknown errors', () => {
        const res = createMockResponse();
        const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
        const unexpected = new Error('Unexpected failure');

        handleError(res, unexpected);

        expect(consoleSpy).toHaveBeenCalledWith(unexpected);
        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({ error: 'Internal server error - check logs' });
    });
});
