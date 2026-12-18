import { jest } from '@jest/globals';
import { ConfirmationCodeRepositoryImpl } from '../../../../src/infrastructure/repository/confirmation-code.repository.impl';
import { ConfirmationCodeDatasource } from '../../../../src/domain/datasources/confirmation-code.datasource';
import { ConfirmationCodeEntity } from '../../../../src/domain/entities/auth/confirmation-code.entity';

describe('ConfirmationCodeRepositoryImpl', () => {
    const datasource: jest.Mocked<ConfirmationCodeDatasource> = {
        save: jest.fn(),
        findByUser: jest.fn(),
        deleteByUser: jest.fn(),
    };
    const repository = new ConfirmationCodeRepositoryImpl(datasource);

    it('should delegate save, findByUser, and deleteByUser to datasource', async () => {
        const entity = new ConfirmationCodeEntity({
            id: 'c1',
            userId: 'u1',
            code: '123456',
            expiresAt: new Date(),
        });
        const expiresAt = new Date();

        datasource.save.mockResolvedValue(entity);
        datasource.findByUser.mockResolvedValue(entity);
        datasource.deleteByUser.mockResolvedValue(undefined);

        await expect(repository.save('u1', '123456', expiresAt)).resolves.toBe(entity);
        expect(datasource.save).toHaveBeenCalledWith('u1', '123456', expiresAt);

        await expect(repository.findByUser('u1')).resolves.toBe(entity);
        expect(datasource.findByUser).toHaveBeenCalledWith('u1');

        await expect(repository.deleteByUser('u1')).resolves.toBeUndefined();
        expect(datasource.deleteByUser).toHaveBeenCalledWith('u1');
    });
});
