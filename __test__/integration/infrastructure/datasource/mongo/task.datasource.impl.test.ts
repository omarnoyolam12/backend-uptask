import mongoose from 'mongoose';
import {
    clearTestMongo,
    connectTestMongo,
    disconnectTestMongo,
} from '../../../../helpers/mongo-memory';
import { TaskMongoDatasourceImpl } from '../../../../../src/infrastructure/datasource/mongo/task.datasource.impl';
import {
    CreateTaskDto,
    UpdateTaskDto,
    UpdateTaskStatusDto,
} from '../../../../../src/domain/dtos/task';
import { TaskEntity, TaskStatus } from '../../../../../src/domain/entities/task';
import { CustomError } from '../../../../../src/domain/errors/custom.error';

describe('TaskMongoDatasourceImpl Integration', () => {
    const datasource = new TaskMongoDatasourceImpl();

    beforeAll(async () => {
        await connectTestMongo();
    });

    afterEach(async () => {
        await clearTestMongo();
    });

    afterAll(async () => {
        await disconnectTestMongo();
    });

    it('should create, getByProject (with/without status), and getById', async () => {
        const projectId = new mongoose.Types.ObjectId().toString();
        const otherProjectId = new mongoose.Types.ObjectId().toString();

        const [, dto1] = CreateTaskDto.create({
            projectId,
            requesterId: new mongoose.Types.ObjectId().toString(),
            name: 'Tarea 1',
            description: 'Desc 1',
        });
        const [, dto2] = CreateTaskDto.create({
            projectId,
            requesterId: new mongoose.Types.ObjectId().toString(),
            name: 'Tarea 2',
        });
        const [, dtoOther] = CreateTaskDto.create({
            projectId: otherProjectId,
            requesterId: new mongoose.Types.ObjectId().toString(),
            name: 'Tarea otro proyecto',
        });

        const task1 = await datasource.create(dto1!);
        const task2 = await datasource.create(dto2!);
        await datasource.create(dtoOther!);

        expect(task1).toBeInstanceOf(TaskEntity);
        expect(task1.status).toBe(TaskStatus.PENDING);

        const [, statusDto] = UpdateTaskStatusDto.create({
            id: task2.id,
            projectId,
            requesterId: new mongoose.Types.ObjectId().toString(),
            status: TaskStatus.COMPLETED,
        });
        await datasource.updateStatus(statusDto!);

        const allProjectTasks = await datasource.getByProject(projectId);
        expect(allProjectTasks).toHaveLength(2);

        const completedTasks = await datasource.getByProject(projectId, TaskStatus.COMPLETED);
        expect(completedTasks).toHaveLength(1);
        expect(completedTasks[0].id).toBe(task2.id);

        const fetched = await datasource.getById(task1.id);
        expect(fetched.id).toBe(task1.id);
        expect(fetched.name).toBe('Tarea 1');
    });

    it('should update task fields and status scoped to project, and delete / deleteByProject', async () => {
        const projectId = new mongoose.Types.ObjectId().toString();
        const otherProjectId = new mongoose.Types.ObjectId().toString();

        const [, createDto] = CreateTaskDto.create({
            projectId,
            requesterId: new mongoose.Types.ObjectId().toString(),
            name: 'Original',
        });
        const created = await datasource.create(createDto!);

        const [, wrongProjectUpdate] = UpdateTaskDto.create({
            id: created.id,
            projectId: otherProjectId,
            requesterId: new mongoose.Types.ObjectId().toString(),
            values: { name: 'Hack' },
        });
        await expect(datasource.update(wrongProjectUpdate!)).rejects.toMatchObject({
            statusCode: 404,
            message: 'Tarea no encontrada',
        });

        const [, updateDto] = UpdateTaskDto.create({
            id: created.id,
            projectId,
            requesterId: new mongoose.Types.ObjectId().toString(),
            values: { name: 'Actualizada', description: 'Nueva desc' },
        });
        const updated = await datasource.update(updateDto!);
        expect(updated.name).toBe('Actualizada');
        expect(updated.description).toBe('Nueva desc');

        const [, statusDto] = UpdateTaskStatusDto.create({
            id: created.id,
            projectId,
            requesterId: new mongoose.Types.ObjectId().toString(),
            status: TaskStatus.IN_REVIEW,
        });
        const statusUpdated = await datasource.updateStatus(statusDto!);
        expect(statusUpdated.status).toBe(TaskStatus.IN_REVIEW);

        const deleted = await datasource.delete(created.id);
        expect(deleted.id).toBe(created.id);

        await expect(datasource.getById(created.id)).rejects.toBeInstanceOf(CustomError);
        await expect(datasource.getById(created.id)).rejects.toMatchObject({
            statusCode: 404,
            message: 'Tarea no encontrada',
        });

        const [, d1] = CreateTaskDto.create({
            projectId,
            requesterId: new mongoose.Types.ObjectId().toString(),
            name: 'A',
        });
        const [, d2] = CreateTaskDto.create({
            projectId,
            requesterId: new mongoose.Types.ObjectId().toString(),
            name: 'B',
        });
        await datasource.create(d1!);
        await datasource.create(d2!);

        await datasource.deleteByProject(projectId);
        const remaining = await datasource.getByProject(projectId);
        expect(remaining).toHaveLength(0);
    });

    it('should throw 400 for invalid ObjectIds', async () => {
        const [, badCreate] = CreateTaskDto.create({
            projectId: 'invalid-id',
            requesterId: 'user-1',
            name: 'Task',
        });

        await expect(datasource.create(badCreate!)).rejects.toMatchObject({ statusCode: 400 });
        await expect(datasource.getByProject('invalid-id')).rejects.toMatchObject({
            statusCode: 400,
        });
        await expect(datasource.getById('invalid-id')).rejects.toMatchObject({ statusCode: 400 });
        await expect(datasource.delete('invalid-id')).rejects.toMatchObject({ statusCode: 400 });
        await expect(datasource.deleteByProject('invalid-id')).rejects.toMatchObject({
            statusCode: 400,
        });
    });
});
