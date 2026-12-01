import { Types } from 'mongoose';
import { UserCredentialsEntity } from '../../../../../src/domain/entities/users/user-credentials.entity';
import { CustomError } from '../../../../../src/domain/errors/custom.error';

describe('UserCredentialsEntity', () => {
    it('should create entity from valid object', () => {
        const _id = new Types.ObjectId();
        const entity = UserCredentialsEntity.fromObject({
            _id,
            password: 'hashed-password',
            email: 'omar@example.com',
            isConfirmed: false,
        });

        expect(entity).toBeInstanceOf(UserCredentialsEntity);
        expect(entity).toEqual({
            id: _id.toString(),
            password: 'hashed-password',
            email: 'omar@example.com',
            isConfirmed: false,
        });
    });

    it.each([
        [
            'missing id',
            { password: 'p', email: 'e@e.com', isConfirmed: true },
            'El ID de usuario es requerido',
        ],
        [
            'missing password',
            { id: '1', email: 'e@e.com', isConfirmed: true },
            'La contraseña es requerida',
        ],
        [
            'missing email',
            { id: '1', password: 'p', isConfirmed: true },
            'El email del usuario es requerido',
        ],
        [
            'missing isConfirmed',
            { id: '1', password: 'p', email: 'e@e.com' },
            'El estado de confirmación es requerido',
        ],
    ])('should throw CustomError.internalServer when %s', (_label, input, expectedMessage) => {
        try {
            UserCredentialsEntity.fromObject(input);
            throw new Error('Expected error to be thrown');
        } catch (error) {
            expect(error).toBeInstanceOf(CustomError);
            expect((error as CustomError).statusCode).toBe(500);
            expect((error as CustomError).message).toBe(expectedMessage);
        }
    });
});
