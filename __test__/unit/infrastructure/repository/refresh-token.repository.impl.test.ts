import { jest } from '@jest/globals';
import { RefreshTokenRepositoryImpl } from '../../../../src/infrastructure/repository/refresh-token.repository.impl';
import { RefreshTokenDatasource } from '../../../../src/domain/datasources/refresh-token.datasource';
import { RefreshTokenEntity } from '../../../../src/domain/entities/auth/refresh-token.entity';

describe('RefreshTokenRepositoryImpl', () => {
    const datasource: jest.Mocked<RefreshTokenDatasource> = {
        save: jest.fn(),
        findByHash: jest.fn(),
        deleteByHash: jest.fn(),
        deleteByUser: jest.fn(),
    };
    const repository = new RefreshTokenRepositoryImpl(datasource);

    it('should delegate save, findByHash, deleteByHash, and deleteByUser to datasource', async () => {
        const entity = new RefreshTokenEntity({
            id: 'rt1',
            userId: 'u1',
            token: 'hash',
            expiresAt: new Date(),
        });
        const expiresAt = new Date();

        datasource.save.mockResolvedValue(entity);
        datasource.findByHash.mockResolvedValue(entity);
        datasource.deleteByHash.mockResolvedValue(undefined);
        datasource.deleteByUser.mockResolvedValue(undefined);

        await expect(repository.save('u1', 'hash', expiresAt)).resolves.toBe(entity);
        await expect(repository.findByHash('hash')).resolves.toBe(entity);
        await expect(repository.deleteByHash('hash')).resolves.toBeUndefined();
        await expect(repository.deleteByUser('u1')).resolves.toBeUndefined();

        expect(datasource.save).toHaveBeenCalledWith('u1', 'hash', expiresAt);
        expect(datasource.findByHash).toHaveBeenCalledWith('hash');
        expect(datasource.deleteByHash).toHaveBeenCalledWith('hash');
        expect(datasource.deleteByUser).toHaveBeenCalledWith('u1');
    });
});
