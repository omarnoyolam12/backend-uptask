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
import { TaskModel } from '../../../../src/data/mongo/models/task.model';
import { TaskStatus } from '../../../../src/domain/entities/task';

describe('Mongo Models Integration', () => {
    beforeAll(async () => {
        await connectTestMongo();
        await Promise.all([
            UserModel.syncIndexes(),
            ProjectModel.syncIndexes(),
            ConfirmationCodeModel.syncIndexes(),
            RefreshTokenModel.syncIndexes(),
            TaskModel.syncIndexes(),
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

    describe('TaskModel', () => {
        it('should create a task with default status pending, trim fields, and set timestamps', async () => {
            const projectId = new mongoose.Types.ObjectId();

            const task = await TaskModel.create({
                name: '  Diseñar esquema  ',
                description: '  Definir índices y validaciones  ',
                project: projectId,
            });

            expect(task.name).toBe('Diseñar esquema');
            expect(task.description).toBe('Definir índices y validaciones');
            expect(task.status).toBe(TaskStatus.PENDING);
            expect(task.project.toString()).toBe(projectId.toString());
            expect(task.createdAt).toBeInstanceOf(Date);
            expect(task.updatedAt).toBeInstanceOf(Date);
        });

        it('should reject invalid status and require name and project', async () => {
            const projectId = new mongoose.Types.ObjectId();

            await expect(
                TaskModel.create({
                    name: 'Tarea inválida',
                    status: 'invalid_status',
                    project: projectId,
                }),
            ).rejects.toThrow('El estado de la tarea no es válido');

            await expect(
                TaskModel.create({
                    project: projectId,
                }),
            ).rejects.toThrow('El nombre de la tarea es requerido');

            await expect(
                TaskModel.create({
                    name: 'Sin proyecto',
                }),
            ).rejects.toThrow('El proyecto es requerido');
        });

        it('should define compound index (project, status)', async () => {
            const indexes = await TaskModel.collection.indexes();
            const hasCompoundIndex = indexes.some(
                (idx) => idx.key?.project === 1 && idx.key?.status === 1,
            );

            expect(hasCompoundIndex).toBe(true);
        });
    });
});
