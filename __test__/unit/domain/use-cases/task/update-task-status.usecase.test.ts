import { UpdateTaskStatusDto } from '../../../../../src/domain/dtos/task';
import { TaskStatus } from '../../../../../src/domain/entities/task';
import { ProjectAccessService } from '../../../../../src/domain/services';
import { UpdateTaskStatus } from '../../../../../src/domain/use-cases/task';
import {
    createMockProjectRepository,
    createMockTaskRepository,
    makeProjectEntity,
    makeTaskEntity,
} from '../../../../helpers/mocks';

describe('UpdateTaskStatus UseCase', () => {
    it.each(['manager-1', 'collab-1'])(
        'should allow member %s to update task status',
        async (requesterId) => {
            const taskRepository = createMockTaskRepository();
            const projectRepository = createMockProjectRepository();
            const projectAccessService = new ProjectAccessService(projectRepository);
            const updatedTask = makeTaskEntity({ status: TaskStatus.COMPLETED });

            projectRepository.getById.mockResolvedValue(makeProjectEntity());
            taskRepository.updateStatus.mockResolvedValue(updatedTask);

            const [, dto] = UpdateTaskStatusDto.create({
                id: 'task-1',
                projectId: 'project-1',
                requesterId,
                status: TaskStatus.COMPLETED,
            });

            const useCase = new UpdateTaskStatus(taskRepository, projectAccessService);
            const result = await useCase.execute(dto!);

            expect(taskRepository.updateStatus).toHaveBeenCalledWith(dto);
            expect(result).toBe(updatedTask);
        },
    );

    it('should throw 404 when requester is not a project member', async () => {
        const taskRepository = createMockTaskRepository();
        const projectRepository = createMockProjectRepository();
        const projectAccessService = new ProjectAccessService(projectRepository);
        projectRepository.getById.mockResolvedValue(makeProjectEntity());

        const [, dto] = UpdateTaskStatusDto.create({
            id: 'task-1',
            projectId: 'project-1',
            requesterId: 'stranger-1',
            status: TaskStatus.IN_PROGRESS,
        });

        const useCase = new UpdateTaskStatus(taskRepository, projectAccessService);

        await expect(useCase.execute(dto!)).rejects.toMatchObject({
            statusCode: 404,
            message: 'Proyecto no encontrado',
        });
        expect(taskRepository.updateStatus).not.toHaveBeenCalled();
    });
});
