import { Types } from 'mongoose';
import { RefreshTokenEntity } from '../../../../../src/domain/entities/auth/refresh-token.entity';
import { CustomError } from '../../../../../src/domain/errors/custom.error';

describe('RefreshTokenEntity', () => {
    const expiresAt = new Date('2026-12-08T12:00:00.000Z');

    it('should create entity from valid object with id, userId, and token', () => {
        const entity = RefreshTokenEntity.fromObject({
            id: 'rt-1',
            userId: 'user-1',
            token: 'hashed-token',
            expiresAt,
        });

        expect(entity).toBeInstanceOf(RefreshTokenEntity);
        expect(entity).toEqual({
            id: 'rt-1',
            userId: 'user-1',
            token: 'hashed-token',
            expiresAt,
        });
    });

    it('should create entity from mongoose-like object with _id, user, tokenHash, and ISO string date', () => {
        const _id = new Types.ObjectId();
        const user = new Types.ObjectId();
        const entity = RefreshTokenEntity.fromObject({
            _id,
            user,
            tokenHash: 'sha256-hash',
            expiresAt: expiresAt.toISOString(),
        });

        expect(entity.id).toBe(_id.toString());
        expect(entity.userId).toBe(user.toString());
        expect(entity.token).toBe('sha256-hash');
        expect(entity.expiresAt).toEqual(expiresAt);
    });

    it.each([
        ['missing id', { userId: 'u1', token: 'tok', expiresAt }, 'El id es requerido'],
        [
            'missing userId',
            { id: 'rt1', token: 'tok', expiresAt },
            'El id del usuario es requerido',
        ],
        ['missing token', { id: 'rt1', userId: 'u1', expiresAt }, 'El token es requerido'],
        [
            'missing expiresAt',
            { id: 'rt1', userId: 'u1', token: 'tok' },
            'La fecha de expiración es requerida',
        ],
    ])('should throw CustomError.internalServer when %s', (_label, input, expectedMessage) => {
        try {
            RefreshTokenEntity.fromObject(input);
            throw new Error('Expected error to be thrown');
        } catch (error) {
            expect(error).toBeInstanceOf(CustomError);
            expect((error as CustomError).statusCode).toBe(500);
            expect((error as CustomError).message).toBe(expectedMessage);
        }
    });
});
