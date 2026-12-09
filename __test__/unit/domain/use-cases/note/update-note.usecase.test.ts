import { UpdateNoteDto } from '../../../../../src/domain/dtos/note';
import { ProjectAccessService } from '../../../../../src/domain/services';
import { UpdateNote } from '../../../../../src/domain/use-cases/note';
import {
    createMockNoteRepository,
    createMockProjectRepository,
    createMockTaskRepository,
    makeNoteEntity,
    makeProjectEntity,
    makeTaskEntity,
    makeUserSummaryEntity,
} from '../../../../helpers/mocks';

describe('UpdateNote UseCase', () => {
    const setup = () => {
        const noteRepository = createMockNoteRepository();
        const taskRepository = createMockTaskRepository();
        const projectRepository = createMockProjectRepository();
        const projectAccessService = new ProjectAccessService(projectRepository);
        const useCase = new UpdateNote(noteRepository, taskRepository, projectAccessService);

        return { useCase, noteRepository, taskRepository, projectRepository };
    };

    it('should allow author who is still a member to update their note', async () => {
        const { useCase, noteRepository, taskRepository, projectRepository } = setup();
        const existingNote = makeNoteEntity({
            author: makeUserSummaryEntity({ id: 'collab-1' }),
        });
        const updatedNote = makeNoteEntity({ content: 'Actualizada' });

        projectRepository.getById.mockResolvedValue(makeProjectEntity());
        taskRepository.getById.mockResolvedValue(makeTaskEntity({ projectId: 'project-1' }));
        noteRepository.getById.mockResolvedValue(existingNote);
        noteRepository.update.mockResolvedValue(updatedNote);

        const [, dto] = UpdateNoteDto.create({
            id: 'note-1',
            projectId: 'project-1',
            taskId: 'task-1',
            requesterId: 'collab-1',
            content: 'Actualizada',
        });

        const result = await useCase.execute(dto!);

        expect(noteRepository.getById).toHaveBeenCalledWith('note-1');
        expect(noteRepository.update).toHaveBeenCalledWith(dto);
        expect(result).toBe(updatedNote);
    });

    it('should throw 404 when author is no longer a project member', async () => {
        const { useCase, noteRepository, projectRepository } = setup();
        projectRepository.getById.mockResolvedValue(makeProjectEntity({ collaboratorIds: [] }));

        const [, dto] = UpdateNoteDto.create({
            id: 'note-1',
            projectId: 'project-1',
            taskId: 'task-1',
            requesterId: 'collab-1',
            content: 'Actualizada',
        });

        await expect(useCase.execute(dto!)).rejects.toMatchObject({
            statusCode: 404,
            message: 'Proyecto no encontrado',
        });
        expect(noteRepository.update).not.toHaveBeenCalled();
    });

    it('should throw 404 when task does not belong to the project', async () => {
        const { useCase, noteRepository, taskRepository, projectRepository } = setup();
        projectRepository.getById.mockResolvedValue(makeProjectEntity());
        taskRepository.getById.mockResolvedValue(makeTaskEntity({ projectId: 'other-project' }));

        const [, dto] = UpdateNoteDto.create({
            id: 'note-1',
            projectId: 'project-1',
            taskId: 'task-1',
            requesterId: 'manager-1',
            content: 'Actualizada',
        });

        await expect(useCase.execute(dto!)).rejects.toMatchObject({
            statusCode: 404,
            message: 'Tarea no encontrada',
        });
        expect(noteRepository.update).not.toHaveBeenCalled();
    });

    it('should throw 404 when note does not belong to task or project', async () => {
        const { useCase, noteRepository, taskRepository, projectRepository } = setup();
        projectRepository.getById.mockResolvedValue(makeProjectEntity());
        taskRepository.getById.mockResolvedValue(makeTaskEntity());
        noteRepository.getById.mockResolvedValue(makeNoteEntity({ taskId: 'other-task' }));

        const [, dto] = UpdateNoteDto.create({
            id: 'note-1',
            projectId: 'project-1',
            taskId: 'task-1',
            requesterId: 'manager-1',
            content: 'Actualizada',
        });

        await expect(useCase.execute(dto!)).rejects.toMatchObject({
            statusCode: 404,
            message: 'Nota no encontrada',
        });
        expect(noteRepository.update).not.toHaveBeenCalled();
    });

    it('should throw 403 when another member (even manager) tries to update someone else note', async () => {
        const { useCase, noteRepository, taskRepository, projectRepository } = setup();
        projectRepository.getById.mockResolvedValue(makeProjectEntity());
        taskRepository.getById.mockResolvedValue(makeTaskEntity());
        noteRepository.getById.mockResolvedValue(
            makeNoteEntity({ author: makeUserSummaryEntity({ id: 'collab-1' }) }),
        );

        const [, dto] = UpdateNoteDto.create({
            id: 'note-1',
            projectId: 'project-1',
            taskId: 'task-1',
            requesterId: 'manager-1',
            content: 'Hack',
        });

        await expect(useCase.execute(dto!)).rejects.toMatchObject({
            statusCode: 403,
            message: 'Solo el autor puede actualizar esta nota',
        });
        expect(noteRepository.update).not.toHaveBeenCalled();
    });
});
