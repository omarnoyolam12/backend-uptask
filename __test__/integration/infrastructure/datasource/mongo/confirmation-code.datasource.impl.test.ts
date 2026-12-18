import mongoose from 'mongoose';
import {
    clearTestMongo,
    connectTestMongo,
    disconnectTestMongo,
} from '../../../../helpers/mongo-memory';
import { ConfirmationCodeMongoDatasourceImpl } from '../../../../../src/infrastructure/datasource/mongo/confirmation-code.datasource.impl';
import { ConfirmationCodeEntity } from '../../../../../src/domain/entities/auth/confirmation-code.entity';

describe('ConfirmationCodeMongoDatasourceImpl Integration', () => {
    const datasource = new ConfirmationCodeMongoDatasourceImpl();

    beforeAll(async () => {
        await connectTestMongo();
    });

    afterEach(async () => {
        await clearTestMongo();
    });

    afterAll(async () => {
        await disconnectTestMongo();
    });

    it('should save a confirmation code and replace previous codes for the same user', async () => {
        const userId = new mongoose.Types.ObjectId().toString();
        const expires1 = new Date(Date.now() + 60_000);
        const expires2 = new Date(Date.now() + 120_000);

        const first = await datasource.save(userId, '111111', expires1);
        expect(first).toBeInstanceOf(ConfirmationCodeEntity);
        expect(first.code).toBe('111111');

        const second = await datasource.save(userId, '222222', expires2);
        expect(second.code).toBe('222222');

        const found = await datasource.findByUser(userId);
        expect(found?.code).toBe('222222');
        expect(found?.userId).toBe(userId);
    });

    it('should return null when user has no confirmation code and deleteByUser removes it', async () => {
        const userId = new mongoose.Types.ObjectId().toString();
        await expect(datasource.findByUser(userId)).resolves.toBeNull();

        await datasource.save(userId, '123456', new Date(Date.now() + 60_000));
        await datasource.deleteByUser(userId);

        await expect(datasource.findByUser(userId)).resolves.toBeNull();
    });

    it('should throw CustomError.badRequest for invalid ObjectIds', async () => {
        await expect(datasource.save('bad-id', '123456', new Date())).rejects.toMatchObject({
            statusCode: 400,
            message: 'ID de usuario no válido',
        });
        await expect(datasource.findByUser('bad-id')).rejects.toMatchObject({
            statusCode: 400,
            message: 'ID de usuario no válido',
        });
        await expect(datasource.deleteByUser('bad-id')).rejects.toMatchObject({
            statusCode: 400,
            message: 'ID de usuario no válido',
        });
    });
});
