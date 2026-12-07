import { ProjectAccessService } from '../../../../../src/domain/services';
import { GetTask } from '../../../../../src/domain/use-cases/task';
import {
    createMockProjectRepository,
    createMockTaskRepository,
    makeProjectEntity,
    makeTaskEntity,
} from '../../../../helpers/mocks';

describe('GetTask UseCase', () => {
    it.each(['manager-1', 'collab-1'])('should return task for member %s', async (requesterId) => {
        const taskRepository = createMockTaskRepository();
        const projectRepository = createMockProjectRepository();
        const projectAccessService = new ProjectAccessService(projectRepository);
        const task = makeTaskEntity({ projectId: 'project-1' });

        projectRepository.getById.mockResolvedValue(makeProjectEntity());
        taskRepository.getById.mockResolvedValue(task);

        const useCase = new GetTask(taskRepository, projectAccessService);
        const result = await useCase.execute('task-1', 'project-1', requesterId);

        expect(taskRepository.getById).toHaveBeenCalledWith('task-1');
        expect(result).toBe(task);
    });

    it('should throw 404 when requester is not a project member', async () => {
        const taskRepository = createMockTaskRepository();
        const projectRepository = createMockProjectRepository();
        const projectAccessService = new ProjectAccessService(projectRepository);
        projectRepository.getById.mockResolvedValue(makeProjectEntity());

        const useCase = new GetTask(taskRepository, projectAccessService);

        await expect(useCase.execute('task-1', 'project-1', 'stranger-1')).rejects.toMatchObject({
            statusCode: 404,
            message: 'Proyecto no encontrado',
        });
        expect(taskRepository.getById).not.toHaveBeenCalled();
    });
});
