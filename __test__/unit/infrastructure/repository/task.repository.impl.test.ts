import { jest } from '@jest/globals';
import { TaskDatasource } from '../../../../src/domain/datasources/task.datasource';
import {
    CreateTaskDto,
    UpdateTaskDto,
    UpdateTaskStatusDto,
} from '../../../../src/domain/dtos/task';
import { TaskStatus } from '../../../../src/domain/entities/task';
import { TaskRepositoryImpl } from '../../../../src/infrastructure/repository/task.repository.impl';
import { makeTaskEntity } from '../../../helpers/mocks';

describe('TaskRepositoryImpl', () => {
    const createMockDatasource = (): jest.Mocked<TaskDatasource> => ({
        create: jest.fn(),
        getByProject: jest.fn(),
        getById: jest.fn(),
        update: jest.fn(),
        updateStatus: jest.fn(),
        delete: jest.fn(),
        deleteByProject: jest.fn(),
    });

    it('should delegate all calls to TaskDatasource', async () => {
        const datasource = createMockDatasource();
        const repository = new TaskRepositoryImpl(datasource);
        const task = makeTaskEntity();

        datasource.create.mockResolvedValue(task);
        datasource.getByProject.mockResolvedValue([task]);
        datasource.getById.mockResolvedValue(task);
        datasource.update.mockResolvedValue(task);
        datasource.updateStatus.mockResolvedValue(task);
        datasource.delete.mockResolvedValue(task);
        datasource.deleteByProject.mockResolvedValue(undefined);

        const [, createDto] = CreateTaskDto.create({
            projectId: 'project-1',
            requesterId: 'manager-1',
            name: 'Tarea 1',
        });
        const [, updateDto] = UpdateTaskDto.create({
            id: 'task-1',
            projectId: 'project-1',
            requesterId: 'manager-1',
            values: { name: 'Tarea 1 editada' },
        });
        const [, updateStatusDto] = UpdateTaskStatusDto.create({
            id: 'task-1',
            projectId: 'project-1',
            requesterId: 'collab-1',
            status: TaskStatus.COMPLETED,
        });

        await expect(repository.create(createDto!)).resolves.toBe(task);
        expect(datasource.create).toHaveBeenCalledWith(createDto);

        await expect(repository.getByProject('project-1', TaskStatus.PENDING)).resolves.toEqual([
            task,
        ]);
        expect(datasource.getByProject).toHaveBeenCalledWith('project-1', TaskStatus.PENDING);

        await expect(repository.getById('task-1')).resolves.toBe(task);
        expect(datasource.getById).toHaveBeenCalledWith('task-1');

        await expect(repository.update(updateDto!)).resolves.toBe(task);
        expect(datasource.update).toHaveBeenCalledWith(updateDto);

        await expect(repository.updateStatus(updateStatusDto!)).resolves.toBe(task);
        expect(datasource.updateStatus).toHaveBeenCalledWith(updateStatusDto);

        await expect(repository.delete('task-1')).resolves.toBe(task);
        expect(datasource.delete).toHaveBeenCalledWith('task-1');

        await expect(repository.deleteByProject('project-1')).resolves.toBeUndefined();
        expect(datasource.deleteByProject).toHaveBeenCalledWith('project-1');
    });
});
