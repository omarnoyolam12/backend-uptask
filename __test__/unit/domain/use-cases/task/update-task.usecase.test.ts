import { UpdateTaskDto } from '../../../../../src/domain/dtos/task';
import { ProjectAccessService } from '../../../../../src/domain/services';
import { UpdateTask } from '../../../../../src/domain/use-cases/task';
import {
    createMockProjectRepository,
    createMockTaskRepository,
    makeProjectEntity,
    makeTaskEntity,
} from '../../../../helpers/mocks';

describe('UpdateTask UseCase', () => {
    it('should allow manager to update task', async () => {
        const taskRepository = createMockTaskRepository();
        const projectRepository = createMockProjectRepository();
        const projectAccessService = new ProjectAccessService(projectRepository);
        const updatedTask = makeTaskEntity({ name: 'Nuevo nombre' });

        projectRepository.getById.mockResolvedValue(makeProjectEntity());
        taskRepository.update.mockResolvedValue(updatedTask);

        const [, dto] = UpdateTaskDto.create({
            id: 'task-1',
            projectId: 'project-1',
            requesterId: 'manager-1',
            values: { name: 'Nuevo nombre' },
        });

        const useCase = new UpdateTask(taskRepository, projectAccessService);
        const result = await useCase.execute(dto!);

        expect(taskRepository.update).toHaveBeenCalledWith(dto);
        expect(result).toBe(updatedTask);
    });

    it('should throw 403 when collaborator tries to update task', async () => {
        const taskRepository = createMockTaskRepository();
        const projectRepository = createMockProjectRepository();
        const projectAccessService = new ProjectAccessService(projectRepository);
        projectRepository.getById.mockResolvedValue(makeProjectEntity());

        const [, dto] = UpdateTaskDto.create({
            id: 'task-1',
            projectId: 'project-1',
            requesterId: 'collab-1',
            values: { name: 'Nuevo nombre' },
        });

        const useCase = new UpdateTask(taskRepository, projectAccessService);

        await expect(useCase.execute(dto!)).rejects.toMatchObject({
            statusCode: 403,
            message: 'Solo el manager puede realizar esta acción',
        });
        expect(taskRepository.update).not.toHaveBeenCalled();
    });

    it('should throw 404 when requester is not a project member', async () => {
        const taskRepository = createMockTaskRepository();
        const projectRepository = createMockProjectRepository();
        const projectAccessService = new ProjectAccessService(projectRepository);
        projectRepository.getById.mockResolvedValue(makeProjectEntity());

        const [, dto] = UpdateTaskDto.create({
            id: 'task-1',
            projectId: 'project-1',
            requesterId: 'stranger-1',
            values: { name: 'Nuevo nombre' },
        });

        const useCase = new UpdateTask(taskRepository, projectAccessService);

        await expect(useCase.execute(dto!)).rejects.toMatchObject({
            statusCode: 404,
            message: 'Proyecto no encontrado',
        });
        expect(taskRepository.update).not.toHaveBeenCalled();
    });
});
