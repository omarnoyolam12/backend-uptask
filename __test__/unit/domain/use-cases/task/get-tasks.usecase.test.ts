import { GetTasksDto } from '../../../../../src/domain/dtos/task';
import { TaskStatus } from '../../../../../src/domain/entities/task';
import { ProjectAccessService } from '../../../../../src/domain/services';
import { GetTasks } from '../../../../../src/domain/use-cases/task';
import {
    createMockProjectRepository,
    createMockTaskRepository,
    makeProjectEntity,
    makeTaskEntity,
} from '../../../../helpers/mocks';

describe('GetTasks UseCase', () => {
    it.each(['manager-1', 'collab-1'])(
        'should return project tasks for member %s with optional status filter',
        async (requesterId) => {
            const taskRepository = createMockTaskRepository();
            const projectRepository = createMockProjectRepository();
            const projectAccessService = new ProjectAccessService(projectRepository);
            const tasks = [makeTaskEntity({ status: TaskStatus.IN_PROGRESS })];

            projectRepository.getById.mockResolvedValue(makeProjectEntity());
            taskRepository.getByProject.mockResolvedValue(tasks);

            const [, dto] = GetTasksDto.create({
                projectId: 'project-1',
                requesterId,
                status: TaskStatus.IN_PROGRESS,
            });

            const useCase = new GetTasks(taskRepository, projectAccessService);
            const result = await useCase.execute(dto!);

            expect(projectRepository.getById).toHaveBeenCalledWith('project-1');
            expect(taskRepository.getByProject).toHaveBeenCalledWith(
                'project-1',
                TaskStatus.IN_PROGRESS,
            );
            expect(result).toEqual(tasks);
        },
    );

    it('should throw 404 when requester is not a project member', async () => {
        const taskRepository = createMockTaskRepository();
        const projectRepository = createMockProjectRepository();
        const projectAccessService = new ProjectAccessService(projectRepository);
        projectRepository.getById.mockResolvedValue(makeProjectEntity());

        const [, dto] = GetTasksDto.create({
            projectId: 'project-1',
            requesterId: 'stranger-1',
        });

        const useCase = new GetTasks(taskRepository, projectAccessService);

        await expect(useCase.execute(dto!)).rejects.toMatchObject({
            statusCode: 404,
            message: 'Proyecto no encontrado',
        });
        expect(taskRepository.getByProject).not.toHaveBeenCalled();
    });
});
