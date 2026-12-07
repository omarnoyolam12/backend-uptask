import { ProjectAccessService } from '../../../../../src/domain/services';
import { DeleteTask } from '../../../../../src/domain/use-cases/task';
import {
    createMockNoteRepository,
    createMockProjectRepository,
    createMockTaskRepository,
    makeProjectEntity,
    makeTaskEntity,
} from '../../../../helpers/mocks';

describe('DeleteTask UseCase', () => {
    it('should delete task notes first and then delete the task when requester is manager', async () => {
        const taskRepository = createMockTaskRepository();
        const projectRepository = createMockProjectRepository();
        const projectAccessService = new ProjectAccessService(projectRepository);
        const noteRepository = createMockNoteRepository();
        const deletedTask = makeTaskEntity();

        const callOrder: string[] = [];
        projectRepository.getById.mockResolvedValue(makeProjectEntity());
        noteRepository.deleteByTask.mockImplementation(async () => {
            callOrder.push('deleteNotes');
        });
        taskRepository.delete.mockImplementation(async () => {
            callOrder.push('deleteTask');
            return deletedTask;
        });

        const useCase = new DeleteTask(taskRepository, projectAccessService, noteRepository);
        const result = await useCase.execute('task-1', 'project-1', 'manager-1');

        expect(noteRepository.deleteByTask).toHaveBeenCalledWith('task-1');
        expect(taskRepository.delete).toHaveBeenCalledWith('task-1');
        expect(callOrder).toEqual(['deleteNotes', 'deleteTask']);
        expect(result).toBe(deletedTask);
    });

    it('should throw 403 when collaborator tries to delete task', async () => {
        const taskRepository = createMockTaskRepository();
        const projectRepository = createMockProjectRepository();
        const projectAccessService = new ProjectAccessService(projectRepository);
        const noteRepository = createMockNoteRepository();
        projectRepository.getById.mockResolvedValue(makeProjectEntity());

        const useCase = new DeleteTask(taskRepository, projectAccessService, noteRepository);

        await expect(useCase.execute('task-1', 'project-1', 'collab-1')).rejects.toMatchObject({
            statusCode: 403,
            message: 'Solo el manager puede realizar esta acción',
        });
        expect(noteRepository.deleteByTask).not.toHaveBeenCalled();
        expect(taskRepository.delete).not.toHaveBeenCalled();
    });

    it('should throw 404 when requester is not a project member', async () => {
        const taskRepository = createMockTaskRepository();
        const projectRepository = createMockProjectRepository();
        const projectAccessService = new ProjectAccessService(projectRepository);
        const noteRepository = createMockNoteRepository();
        projectRepository.getById.mockResolvedValue(makeProjectEntity());

        const useCase = new DeleteTask(taskRepository, projectAccessService, noteRepository);

        await expect(useCase.execute('task-1', 'project-1', 'stranger-1')).rejects.toMatchObject({
            statusCode: 404,
            message: 'Proyecto no encontrado',
        });
        expect(noteRepository.deleteByTask).not.toHaveBeenCalled();
        expect(taskRepository.delete).not.toHaveBeenCalled();
    });
});
