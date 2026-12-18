import { Types } from 'mongoose';
import { UserSummaryEntity } from '../../../../../src/domain/entities/users/user-summary.entity';
import { CustomError } from '../../../../../src/domain/errors/custom.error';

describe('UserSummaryEntity', () => {
    it('should create entity from valid object', () => {
        const _id = new Types.ObjectId();
        const entity = UserSummaryEntity.fromObject({
            _id,
            name: 'Omar',
            username: 'omar',
            avatarUrl: 'https://example.com/a.png',
        });

        expect(entity).toBeInstanceOf(UserSummaryEntity);
        expect(entity).toEqual({
            id: _id.toString(),
            name: 'Omar',
            username: 'omar',
            avatarUrl: 'https://example.com/a.png',
        });
    });

    it.each([
        ['missing id', { name: 'Omar', username: 'omar' }, 'El ID de usuario es requerido'],
        ['missing name', { id: '1', username: 'omar' }, 'El nombre es requerido'],
        ['missing username', { id: '1', name: 'Omar' }, 'El email es requerido'],
    ])('should throw CustomError.internalServer when %s', (_label, input, expectedMessage) => {
        try {
            UserSummaryEntity.fromObject(input);
            throw new Error('Expected error to be thrown');
        } catch (error) {
            expect(error).toBeInstanceOf(CustomError);
            expect((error as CustomError).statusCode).toBe(500);
            expect((error as CustomError).message).toBe(expectedMessage);
        }
    });
});
