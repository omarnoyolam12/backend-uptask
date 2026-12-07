import { CreateTaskDto } from '../../../../../src/domain/dtos/task';
import { ProjectAccessService } from '../../../../../src/domain/services';
import { CreateTask } from '../../../../../src/domain/use-cases/task';
import { CustomError } from '../../../../../src/domain/errors/custom.error';
import {
    createMockProjectRepository,
    createMockTaskRepository,
    makeProjectEntity,
    makeTaskEntity,
} from '../../../../helpers/mocks';

describe('CreateTask UseCase', () => {
    it('should allow manager to create a task', async () => {
        const taskRepository = createMockTaskRepository();
        const projectRepository = createMockProjectRepository();
        const projectAccessService = new ProjectAccessService(projectRepository);
        const project = makeProjectEntity();
        const task = makeTaskEntity();

        projectRepository.getById.mockResolvedValue(project);
        taskRepository.create.mockResolvedValue(task);

        const [, dto] = CreateTaskDto.create({
            projectId: 'project-1',
            requesterId: 'manager-1',
            name: 'Diseñar API',
            description: 'Definir endpoints',
        });

        const useCase = new CreateTask(taskRepository, projectAccessService);
        const result = await useCase.execute(dto!);

        expect(projectRepository.getById).toHaveBeenCalledWith('project-1');
        expect(taskRepository.create).toHaveBeenCalledWith(dto);
        expect(result).toBe(task);
    });

    it('should throw 403 when collaborator tries to create a task', async () => {
        const taskRepository = createMockTaskRepository();
        const projectRepository = createMockProjectRepository();
        const projectAccessService = new ProjectAccessService(projectRepository);
        projectRepository.getById.mockResolvedValue(makeProjectEntity());

        const [, dto] = CreateTaskDto.create({
            projectId: 'project-1',
            requesterId: 'collab-1',
            name: 'Tarea',
        });

        const useCase = new CreateTask(taskRepository, projectAccessService);

        await expect(useCase.execute(dto!)).rejects.toMatchObject({
            statusCode: 403,
            message: 'Solo el manager puede realizar esta acción',
        });
        expect(taskRepository.create).not.toHaveBeenCalled();
    });

    it('should throw 404 when non-member tries to create a task', async () => {
        const taskRepository = createMockTaskRepository();
        const projectRepository = createMockProjectRepository();
        const projectAccessService = new ProjectAccessService(projectRepository);
        projectRepository.getById.mockResolvedValue(makeProjectEntity());

        const [, dto] = CreateTaskDto.create({
            projectId: 'project-1',
            requesterId: 'stranger-1',
            name: 'Tarea',
        });

        const useCase = new CreateTask(taskRepository, projectAccessService);

        await expect(useCase.execute(dto!)).rejects.toBeInstanceOf(CustomError);
        await expect(useCase.execute(dto!)).rejects.toMatchObject({
            statusCode: 404,
            message: 'Proyecto no encontrado',
        });
        expect(taskRepository.create).not.toHaveBeenCalled();
    });
});
