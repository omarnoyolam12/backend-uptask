import { Types } from 'mongoose';
import { ConfirmationCodeEntity } from '../../../../../src/domain/entities/auth/confirmation-code.entity';
import { CustomError } from '../../../../../src/domain/errors/custom.error';

describe('ConfirmationCodeEntity', () => {
    const expiresAt = new Date('2026-12-01T12:00:00.000Z');

    it('should create entity from valid object with id and userId', () => {
        const entity = ConfirmationCodeEntity.fromObject({
            id: 'code-1',
            userId: 'user-1',
            code: '123456',
            expiresAt,
        });

        expect(entity).toBeInstanceOf(ConfirmationCodeEntity);
        expect(entity).toEqual({
            id: 'code-1',
            userId: 'user-1',
            code: '123456',
            expiresAt,
        });
    });

    it('should create entity from mongoose-like object with _id, user ObjectId and string expiresAt', () => {
        const _id = new Types.ObjectId();
        const user = new Types.ObjectId();
        const entity = ConfirmationCodeEntity.fromObject({
            _id,
            user,
            code: '654321',
            expiresAt: expiresAt.toISOString(),
        });

        expect(entity.id).toBe(_id.toString());
        expect(entity.userId).toBe(user.toString());
        expect(entity.code).toBe('654321');
        expect(entity.expiresAt).toEqual(expiresAt);
    });

    it.each([
        ['missing id', { userId: 'u1', code: '123456', expiresAt }, 'El id es requerido'],
        [
            'missing userId',
            { id: 'c1', code: '123456', expiresAt },
            'El id del usuario es requerido',
        ],
        ['missing code', { id: 'c1', userId: 'u1', expiresAt }, 'El código es requerido'],
        [
            'missing expiresAt',
            { id: 'c1', userId: 'u1', code: '123456' },
            'La fecha de expiración es requerida',
        ],
    ])('should throw CustomError.internalServer when %s', (_label, input, expectedMessage) => {
        try {
            ConfirmationCodeEntity.fromObject(input);
            throw new Error('Expected error to be thrown');
        } catch (error) {
            expect(error).toBeInstanceOf(CustomError);
            expect((error as CustomError).statusCode).toBe(500);
            expect((error as CustomError).message).toBe(expectedMessage);
        }
    });
});
