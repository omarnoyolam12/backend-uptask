import mongoose from 'mongoose';
import {
    clearTestMongo,
    connectTestMongo,
    disconnectTestMongo,
} from '../../../../helpers/mongo-memory';
import { RefreshTokenMongoDatasourceImpl } from '../../../../../src/infrastructure/datasource/mongo/refresh-token.datasource.impl';
import { RefreshTokenEntity } from '../../../../../src/domain/entities/auth/refresh-token.entity';

describe('RefreshTokenMongoDatasourceImpl Integration', () => {
    const datasource = new RefreshTokenMongoDatasourceImpl();

    beforeAll(async () => {
        await connectTestMongo();
    });

    afterEach(async () => {
        await clearTestMongo();
    });

    afterAll(async () => {
        await disconnectTestMongo();
    });

    it('should save, findByHash, deleteByHash, and deleteByUser refresh tokens', async () => {
        const userId = new mongoose.Types.ObjectId().toString();
        const otherUserId = new mongoose.Types.ObjectId().toString();
        const expiresAt = new Date(Date.now() + 60_000);

        const saved = await datasource.save(userId, 'hash-1', expiresAt);
        expect(saved).toBeInstanceOf(RefreshTokenEntity);
        expect(saved.userId).toBe(userId);
        expect(saved.token).toBe('hash-1');

        const found = await datasource.findByHash('hash-1');
        expect(found?.id).toBe(saved.id);

        await datasource.deleteByHash('hash-1');
        await expect(datasource.findByHash('hash-1')).resolves.toBeNull();

        await datasource.save(userId, 'hash-2', expiresAt);
        await datasource.save(userId, 'hash-3', expiresAt);
        await datasource.save(otherUserId, 'hash-other', expiresAt);

        await datasource.deleteByUser(userId);

        await expect(datasource.findByHash('hash-2')).resolves.toBeNull();
        await expect(datasource.findByHash('hash-3')).resolves.toBeNull();
        await expect(datasource.findByHash('hash-other')).resolves.not.toBeNull();
    });

    it('should throw CustomError.badRequest for invalid userId on save and deleteByUser', async () => {
        await expect(datasource.save('invalid', 'h', new Date())).rejects.toMatchObject({
            statusCode: 400,
            message: 'ID de usuario no válido',
        });
        await expect(datasource.deleteByUser('invalid')).rejects.toMatchObject({
            statusCode: 400,
            message: 'ID de usuario no válido',
        });
    });
});
