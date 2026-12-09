import { DeleteNoteDto } from '../../../../../src/domain/dtos/note';
import { ProjectAccessService } from '../../../../../src/domain/services';
import { DeleteNote } from '../../../../../src/domain/use-cases/note';
import {
    createMockNoteRepository,
    createMockProjectRepository,
    createMockTaskRepository,
    makeNoteEntity,
    makeProjectEntity,
    makeTaskEntity,
    makeUserSummaryEntity,
} from '../../../../helpers/mocks';

describe('DeleteNote UseCase', () => {
    const setup = () => {
        const noteRepository = createMockNoteRepository();
        const taskRepository = createMockTaskRepository();
        const projectRepository = createMockProjectRepository();
        const projectAccessService = new ProjectAccessService(projectRepository);
        const useCase = new DeleteNote(noteRepository, taskRepository, projectAccessService);

        return { useCase, noteRepository, taskRepository, projectRepository };
    };

    it('should allow author who is still a member to delete their note', async () => {
        const { useCase, noteRepository, taskRepository, projectRepository } = setup();
        const note = makeNoteEntity({
            author: makeUserSummaryEntity({ id: 'collab-1' }),
        });

        projectRepository.getById.mockResolvedValue(makeProjectEntity());
        taskRepository.getById.mockResolvedValue(makeTaskEntity());
        noteRepository.getById.mockResolvedValue(note);
        noteRepository.delete.mockResolvedValue(note);

        const [, dto] = DeleteNoteDto.create({
            id: 'note-1',
            projectId: 'project-1',
            taskId: 'task-1',
            requesterId: 'collab-1',
        });

        const result = await useCase.execute(dto!);

        expect(noteRepository.delete).toHaveBeenCalledWith('note-1');
        expect(result).toBe(note);
    });

    it('should throw 404 when author is no longer a project member', async () => {
        const { useCase, noteRepository, projectRepository } = setup();
        projectRepository.getById.mockResolvedValue(makeProjectEntity({ collaboratorIds: [] }));

        const [, dto] = DeleteNoteDto.create({
            id: 'note-1',
            projectId: 'project-1',
            taskId: 'task-1',
            requesterId: 'collab-1',
        });

        await expect(useCase.execute(dto!)).rejects.toMatchObject({
            statusCode: 404,
            message: 'Proyecto no encontrado',
        });
        expect(noteRepository.delete).not.toHaveBeenCalled();
    });

    it('should throw 404 when task does not belong to the project', async () => {
        const { useCase, noteRepository, taskRepository, projectRepository } = setup();
        projectRepository.getById.mockResolvedValue(makeProjectEntity());
        taskRepository.getById.mockResolvedValue(makeTaskEntity({ projectId: 'other-project' }));

        const [, dto] = DeleteNoteDto.create({
            id: 'note-1',
            projectId: 'project-1',
            taskId: 'task-1',
            requesterId: 'manager-1',
        });

        await expect(useCase.execute(dto!)).rejects.toMatchObject({
            statusCode: 404,
            message: 'Tarea no encontrada',
        });
        expect(noteRepository.delete).not.toHaveBeenCalled();
    });

    it('should throw 404 when note does not belong to task or project', async () => {
        const { useCase, noteRepository, taskRepository, projectRepository } = setup();
        projectRepository.getById.mockResolvedValue(makeProjectEntity());
        taskRepository.getById.mockResolvedValue(makeTaskEntity());
        noteRepository.getById.mockResolvedValue(makeNoteEntity({ projectId: 'other-project' }));

        const [, dto] = DeleteNoteDto.create({
            id: 'note-1',
            projectId: 'project-1',
            taskId: 'task-1',
            requesterId: 'manager-1',
        });

        await expect(useCase.execute(dto!)).rejects.toMatchObject({
            statusCode: 404,
            message: 'Nota no encontrada',
        });
        expect(noteRepository.delete).not.toHaveBeenCalled();
    });

    it('should throw 403 when manager tries to delete another member note', async () => {
        const { useCase, noteRepository, taskRepository, projectRepository } = setup();
        projectRepository.getById.mockResolvedValue(makeProjectEntity());
        taskRepository.getById.mockResolvedValue(makeTaskEntity());
        noteRepository.getById.mockResolvedValue(
            makeNoteEntity({ author: makeUserSummaryEntity({ id: 'collab-1' }) }),
        );

        const [, dto] = DeleteNoteDto.create({
            id: 'note-1',
            projectId: 'project-1',
            taskId: 'task-1',
            requesterId: 'manager-1',
        });

        await expect(useCase.execute(dto!)).rejects.toMatchObject({
            statusCode: 403,
            message: 'Solo el autor puede eliminar esta nota',
        });
        expect(noteRepository.delete).not.toHaveBeenCalled();
    });
});
