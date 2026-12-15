import { jest } from '@jest/globals';
import { PasswordResetCodeRepositoryImpl } from '../../../../src/infrastructure/repository/password-reset-code.repository.impl';
import { PasswordResetCodeDatasource } from '../../../../src/domain/datasources/password-reset-code.datasource';
import { PasswordResetCodeEntity } from '../../../../src/domain/entities/auth/password-reset-code.entity';

describe('PasswordResetCodeRepositoryImpl', () => {
    const datasource: jest.Mocked<PasswordResetCodeDatasource> = {
        save: jest.fn(),
        findByUser: jest.fn(),
        incrementAttempts: jest.fn(),
        deleteByUser: jest.fn(),
    };
    const repository = new PasswordResetCodeRepositoryImpl(datasource);

    it('should delegate save, findByUser, incrementAttempts and deleteByUser to datasource', async () => {
        const expiresAt = new Date();
        const entity = new PasswordResetCodeEntity({
            id: 'c1',
            userId: 'u1',
            code: '123456',
            attempts: 0,
            expiresAt,
        });
        const incrementedEntity = new PasswordResetCodeEntity({
            id: 'c1',
            userId: 'u1',
            code: '123456',
            attempts: 1,
            expiresAt,
        });

        datasource.save.mockResolvedValue(entity);
        datasource.findByUser.mockResolvedValue(entity);
        datasource.incrementAttempts.mockResolvedValue(incrementedEntity);
        datasource.deleteByUser.mockResolvedValue(undefined);

        await expect(repository.save('u1', '123456', expiresAt)).resolves.toBe(entity);
        expect(datasource.save).toHaveBeenCalledWith('u1', '123456', expiresAt);

        await expect(repository.findByUser('u1')).resolves.toBe(entity);
        expect(datasource.findByUser).toHaveBeenCalledWith('u1');

        await expect(repository.incrementAttempts('c1')).resolves.toBe(incrementedEntity);
        expect(datasource.incrementAttempts).toHaveBeenCalledWith('c1');

        await expect(repository.deleteByUser('u1')).resolves.toBeUndefined();
        expect(datasource.deleteByUser).toHaveBeenCalledWith('u1');
    });
});
