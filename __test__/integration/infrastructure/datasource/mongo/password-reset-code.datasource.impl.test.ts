import mongoose from 'mongoose';
import {
    clearTestMongo,
    connectTestMongo,
    disconnectTestMongo,
} from '../../../../helpers/mongo-memory';
import { PasswordResetCodeMongoDatasourceImpl } from '../../../../../src/infrastructure/datasource/mongo/password-reset-code.datasource.impl';
import { PasswordResetCodeEntity } from '../../../../../src/domain/entities/auth/password-reset-code.entity';

describe('PasswordResetCodeMongoDatasourceImpl Integration', () => {
    const datasource = new PasswordResetCodeMongoDatasourceImpl();

    beforeAll(async () => {
        await connectTestMongo();
    });

    afterEach(async () => {
        await clearTestMongo();
    });

    afterAll(async () => {
        await disconnectTestMongo();
    });

    it('should save a reset code, replace previous codes and reset attempts to 0', async () => {
        const userId = new mongoose.Types.ObjectId().toString();
        const expires1 = new Date(Date.now() + 60_000);
        const expires2 = new Date(Date.now() + 120_000);

        const first = await datasource.save(userId, '111111', expires1);
        expect(first).toBeInstanceOf(PasswordResetCodeEntity);
        expect(first.code).toBe('111111');
        expect(first.attempts).toBe(0);

        const incremented = await datasource.incrementAttempts(first.id);
        expect(incremented.attempts).toBe(1);

        const second = await datasource.save(userId, '222222', expires2);
        expect(second.code).toBe('222222');
        expect(second.attempts).toBe(0);

        const found = await datasource.findByUser(userId);
        expect(found?.code).toBe('222222');
        expect(found?.attempts).toBe(0);
        expect(found?.userId).toBe(userId);
    });

    it('should return null when user has no reset code and deleteByUser removes it', async () => {
        const userId = new mongoose.Types.ObjectId().toString();
        await expect(datasource.findByUser(userId)).resolves.toBeNull();

        await datasource.save(userId, '123456', new Date(Date.now() + 60_000));
        await datasource.deleteByUser(userId);

        await expect(datasource.findByUser(userId)).resolves.toBeNull();
    });

    it('should throw CustomError.notFound when incrementing attempts for a non-existent id', async () => {
        const missingId = new mongoose.Types.ObjectId().toString();
        await expect(datasource.incrementAttempts(missingId)).rejects.toMatchObject({
            statusCode: 404,
            message: 'Código de recuperación no encontrado',
        });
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
        await expect(datasource.incrementAttempts('bad-id')).rejects.toMatchObject({
            statusCode: 400,
            message: 'ID de código no válido',
        });
        await expect(datasource.deleteByUser('bad-id')).rejects.toMatchObject({
            statusCode: 400,
            message: 'ID de usuario no válido',
        });
    });
});
