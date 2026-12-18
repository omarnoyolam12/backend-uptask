import { ProjectAccessService } from '../../../../../src/domain/services';
import { GetNotes } from '../../../../../src/domain/use-cases/note';
import {
    createMockNoteRepository,
    createMockProjectRepository,
    createMockTaskRepository,
    makeNoteEntity,
    makeProjectEntity,
    makeTaskEntity,
} from '../../../../helpers/mocks';

describe('GetNotes UseCase', () => {
    const setup = () => {
        const noteRepository = createMockNoteRepository();
        const taskRepository = createMockTaskRepository();
        const projectRepository = createMockProjectRepository();
        const projectAccessService = new ProjectAccessService(projectRepository);
        const useCase = new GetNotes(noteRepository, taskRepository, projectAccessService);

        return { useCase, noteRepository, taskRepository, projectRepository };
    };

    it('should return notes for a project member', async () => {
        const { useCase, noteRepository, taskRepository, projectRepository } = setup();
        const notes = [makeNoteEntity()];

        projectRepository.getById.mockResolvedValue(makeProjectEntity());
        taskRepository.getById.mockResolvedValue(makeTaskEntity({ projectId: 'project-1' }));
        noteRepository.getByTask.mockResolvedValue(notes);

        const result = await useCase.execute('task-1', 'project-1', 'collab-1');

        expect(projectRepository.getById).toHaveBeenCalledWith('project-1');
        expect(taskRepository.getById).toHaveBeenCalledWith('task-1');
        expect(noteRepository.getByTask).toHaveBeenCalledWith('task-1');
        expect(result).toBe(notes);
    });

    it('should throw 404 when requester is not a project member', async () => {
        const { useCase, noteRepository, taskRepository, projectRepository } = setup();
        projectRepository.getById.mockResolvedValue(makeProjectEntity());

        await expect(useCase.execute('task-1', 'project-1', 'stranger-1')).rejects.toMatchObject({
            statusCode: 404,
            message: 'Proyecto no encontrado',
        });
        expect(taskRepository.getById).not.toHaveBeenCalled();
        expect(noteRepository.getByTask).not.toHaveBeenCalled();
    });

    it('should throw 404 when task does not belong to the project', async () => {
        const { useCase, noteRepository, taskRepository, projectRepository } = setup();
        projectRepository.getById.mockResolvedValue(makeProjectEntity());
        taskRepository.getById.mockResolvedValue(makeTaskEntity({ projectId: 'other-project' }));

        await expect(useCase.execute('task-1', 'project-1', 'manager-1')).rejects.toMatchObject({
            statusCode: 404,
            message: 'Tarea no encontrada',
        });
        expect(noteRepository.getByTask).not.toHaveBeenCalled();
    });
});
