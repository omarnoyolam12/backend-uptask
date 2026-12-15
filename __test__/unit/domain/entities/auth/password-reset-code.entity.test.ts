import { Types } from 'mongoose';
import { PasswordResetCodeEntity } from '../../../../../src/domain/entities/auth/password-reset-code.entity';
import { CustomError } from '../../../../../src/domain/errors/custom.error';

describe('PasswordResetCodeEntity', () => {
    const expiresAt = new Date('2026-12-01T12:00:00.000Z');

    it('should create entity from valid object with id, userId and zero attempts', () => {
        const entity = PasswordResetCodeEntity.fromObject({
            id: 'code-1',
            userId: 'user-1',
            code: '123456',
            attempts: 0,
            expiresAt,
        });

        expect(entity).toBeInstanceOf(PasswordResetCodeEntity);
        expect(entity).toEqual({
            id: 'code-1',
            userId: 'user-1',
            code: '123456',
            attempts: 0,
            expiresAt,
        });
    });

    it('should create entity from mongoose-like object with _id, user ObjectId and string expiresAt', () => {
        const _id = new Types.ObjectId();
        const user = new Types.ObjectId();
        const entity = PasswordResetCodeEntity.fromObject({
            _id,
            user,
            code: '654321',
            attempts: 2,
            expiresAt: expiresAt.toISOString(),
        });

        expect(entity.id).toBe(_id.toString());
        expect(entity.userId).toBe(user.toString());
        expect(entity.code).toBe('654321');
        expect(entity.attempts).toBe(2);
        expect(entity.expiresAt).toEqual(expiresAt);
    });

    it.each([
        [
            'missing id',
            { userId: 'u1', code: '123456', attempts: 0, expiresAt },
            'El id es requerido',
        ],
        [
            'missing userId',
            { id: 'c1', code: '123456', attempts: 0, expiresAt },
            'El id del usuario es requerido',
        ],
        [
            'missing code',
            { id: 'c1', userId: 'u1', attempts: 0, expiresAt },
            'El código es requerido',
        ],
        [
            'missing attempts',
            { id: 'c1', userId: 'u1', code: '123456', expiresAt },
            'El número de intentos es inválido',
        ],
        [
            'negative attempts',
            { id: 'c1', userId: 'u1', code: '123456', attempts: -1, expiresAt },
            'El número de intentos es inválido',
        ],
        [
            'NaN attempts',
            { id: 'c1', userId: 'u1', code: '123456', attempts: Number.NaN, expiresAt },
            'El número de intentos es inválido',
        ],
        [
            'missing expiresAt',
            { id: 'c1', userId: 'u1', code: '123456', attempts: 0 },
            'La fecha de expiración es requerida',
        ],
    ])('should throw CustomError.internalServer when %s', (_label, input, expectedMessage) => {
        try {
            PasswordResetCodeEntity.fromObject(input);
            throw new Error('Expected error to be thrown');
        } catch (error) {
            expect(error).toBeInstanceOf(CustomError);
            expect((error as CustomError).statusCode).toBe(500);
            expect((error as CustomError).message).toBe(expectedMessage);
        }
    });

    it('should evaluate isExpired correctly against a reference date', () => {
        const entity = new PasswordResetCodeEntity({
            id: 'c1',
            userId: 'u1',
            code: '123456',
            attempts: 0,
            expiresAt,
        });

        expect(entity.isExpired(new Date('2026-12-01T11:59:59.000Z'))).toBe(false);
        expect(entity.isExpired(new Date('2026-12-01T12:00:00.000Z'))).toBe(true);
        expect(entity.isExpired(new Date('2026-12-01T12:00:01.000Z'))).toBe(true);
    });

    it('should evaluate hasAttemptsLeft correctly against MAX_ATTEMPTS', () => {
        const withAttempts = new PasswordResetCodeEntity({
            id: 'c1',
            userId: 'u1',
            code: '123456',
            attempts: 4,
            expiresAt,
        });
        const exhausted = new PasswordResetCodeEntity({
            id: 'c1',
            userId: 'u1',
            code: '123456',
            attempts: 5,
            expiresAt,
        });

        expect(withAttempts.hasAttemptsLeft()).toBe(true);
        expect(exhausted.hasAttemptsLeft()).toBe(false);
    });
});
