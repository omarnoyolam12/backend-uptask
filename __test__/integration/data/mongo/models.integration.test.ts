import mongoose from 'mongoose';
import {
    connectTestMongo,
    clearTestMongo,
    disconnectTestMongo,
} from '../../../helpers/mongo-memory';
import { UserModel } from '../../../../src/data/mongo/models/user.model';
import { ProjectModel } from '../../../../src/data/mongo/models/project.model';
import { ConfirmationCodeModel } from '../../../../src/data/mongo/models/confirmation-code.model';
import { RefreshTokenModel } from '../../../../src/data/mongo/models/refresh-token.model';

describe('Mongo Models Integration', () => {
    beforeAll(async () => {
        await connectTestMongo();
        await Promise.all([
            UserModel.syncIndexes(),
            ProjectModel.syncIndexes(),
            ConfirmationCodeModel.syncIndexes(),
            RefreshTokenModel.syncIndexes(),
        ]);
    });

    afterEach(async () => {
        await clearTestMongo();
    });

    afterAll(async () => {
        await disconnectTestMongo();
    });

    describe('UserModel', () => {
        it('should create a user with default isConfirmed=false and normalized email/username', async () => {
            const created = await UserModel.create({
                name: '  Omar Noyola  ',
                username: '  OMAR_DEV  ',
                email: '  OMAR@EXAMPLE.COM  ',
                password: 'hashed-password',
            });

            expect(created.name).toBe('Omar Noyola');
            expect(created.username).toBe('omar_dev');
            expect(created.email).toBe('omar@example.com');
            expect(created.isConfirmed).toBe(false);

            const fetched = await UserModel.findById(created._id).lean();
            expect(fetched?.password).toBeUndefined();

            const withPassword = await UserModel.findById(created._id).select('+password').lean();
            expect(withPassword?.password).toBe('hashed-password');
        });

        it('should enforce unique email and username', async () => {
            await UserModel.create({
                name: 'User One',
                username: 'userone',
                email: 'one@example.com',
                password: 'hash',
            });

            await expect(
                UserModel.create({
                    name: 'User Two',
                    username: 'userone',
                    email: 'two@example.com',
                    password: 'hash',
                }),
            ).rejects.toMatchObject({ code: 11000 });

            await expect(
                UserModel.create({
                    name: 'User Three',
                    username: 'userthree',
                    email: 'one@example.com',
                    password: 'hash',
                }),
            ).rejects.toMatchObject({ code: 11000 });
        });
    });

    describe('ProjectModel', () => {
        it('should reject duplicate collaborators and keep manager immutable', async () => {
            const managerId = new mongoose.Types.ObjectId();
            const collabId = new mongoose.Types.ObjectId();
            const otherManagerId = new mongoose.Types.ObjectId();

            await expect(
                ProjectModel.create({
                    name: 'Proyecto Test',
                    client: 'Cliente Test',
                    manager: managerId,
                    collaborators: [collabId, collabId],
                }),
            ).rejects.toThrow('No puede haber colaboradores duplicados');

            const project = await ProjectModel.create({
                name: 'Proyecto Válido',
                client: 'Cliente Válido',
                manager: managerId,
                collaborators: [collabId],
            });

            await ProjectModel.findByIdAndUpdate(project._id, {
                $set: { manager: otherManagerId, name: 'Nuevo Nombre' },
            });

            const reloaded = await ProjectModel.findById(project._id).lean();
            expect(reloaded?.name).toBe('Nuevo Nombre');
            expect(reloaded?.manager.toString()).toBe(managerId.toString());
        });
    });

    describe('ConfirmationCodeModel', () => {
        it('should validate 6-digit code format', async () => {
            const userId = new mongoose.Types.ObjectId();

            await expect(
                ConfirmationCodeModel.create({
                    user: userId,
                    code: '12345',
                    expiresAt: new Date(Date.now() + 60_000),
                }),
            ).rejects.toThrow('El código debe tener 6 dígitos');

            const valid = await ConfirmationCodeModel.create({
                user: userId,
                code: '123456',
                expiresAt: new Date(Date.now() + 60_000),
            });

            expect(valid.code).toBe('123456');
        });
    });

    describe('RefreshTokenModel', () => {
        it('should enforce unique tokenHash', async () => {
            const userId = new mongoose.Types.ObjectId();

            await RefreshTokenModel.create({
                user: userId,
                tokenHash: 'unique-hash-1',
                expiresAt: new Date(Date.now() + 60_000),
            });

            await expect(
                RefreshTokenModel.create({
                    user: userId,
                    tokenHash: 'unique-hash-1',
                    expiresAt: new Date(Date.now() + 60_000),
                }),
            ).rejects.toMatchObject({ code: 11000 });
        });
    });
});
