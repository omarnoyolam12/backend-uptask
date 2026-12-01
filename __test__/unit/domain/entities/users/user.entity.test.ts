import { Types } from 'mongoose';
import { UserEntity } from '../../../../../src/domain/entities/users/user.entity';
import { CustomError } from '../../../../../src/domain/errors/custom.error';

describe('UserEntity', () => {
    const createdAt = new Date('2026-01-01T00:00:00.000Z');

    it('should create entity from valid object', () => {
        const entity = UserEntity.fromObject({
            id: 'user-1',
            name: 'Omar',
            username: 'omar',
            email: 'omar@example.com',
            isConfirmed: true,
            createdAt,
            avatarUrl: 'https://example.com/avatar.png',
        });

        expect(entity).toBeInstanceOf(UserEntity);
        expect(entity).toEqual({
            id: 'user-1',
            name: 'Omar',
            username: 'omar',
            email: 'omar@example.com',
            isConfirmed: true,
            createdAt,
            avatarUrl: 'https://example.com/avatar.png',
        });
    });

    it('should accept _id, isConfirmed=false, and ISO string createdAt', () => {
        const _id = new Types.ObjectId();
        const entity = UserEntity.fromObject({
            _id,
            name: 'Omar',
            username: 'omar',
            email: 'omar@example.com',
            isConfirmed: false,
            createdAt: createdAt.toISOString(),
        });

        expect(entity.id).toBe(_id.toString());
        expect(entity.isConfirmed).toBe(false);
        expect(entity.createdAt).toEqual(createdAt);
        expect(entity.avatarUrl).toBeUndefined();
    });

    it.each([
        [
            'missing id',
            { name: 'O', username: 'o', email: 'o@e.com', isConfirmed: true, createdAt },
            'El id es requerido',
        ],
        [
            'missing name',
            { id: '1', username: 'o', email: 'o@e.com', isConfirmed: true, createdAt },
            'El nombre es requerido',
        ],
        [
            'missing username',
            { id: '1', name: 'O', email: 'o@e.com', isConfirmed: true, createdAt },
            'El nombre de usuario es querido',
        ],
        [
            'missing email',
            { id: '1', name: 'O', username: 'o', isConfirmed: true, createdAt },
            'El email es requerido',
        ],
        [
            'missing isConfirmed',
            { id: '1', name: 'O', username: 'o', email: 'o@e.com', createdAt },
            'La confirmación de la cuenta es necesaria',
        ],
        [
            'missing createdAt',
            { id: '1', name: 'O', username: 'o', email: 'o@e.com', isConfirmed: true },
            'La fecha de creación es necesaria',
        ],
    ])('should throw CustomError.internalServer when %s', (_label, input, expectedMessage) => {
        try {
            UserEntity.fromObject(input);
            throw new Error('Expected error to be thrown');
        } catch (error) {
            expect(error).toBeInstanceOf(CustomError);
            expect((error as CustomError).statusCode).toBe(500);
            expect((error as CustomError).message).toBe(expectedMessage);
        }
    });
});
