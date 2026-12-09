import { CreateNoteDto } from '../../../../../src/domain/dtos/note';
import { ProjectAccessService } from '../../../../../src/domain/services';
import { CreateNote } from '../../../../../src/domain/use-cases/note';
import {
    createMockNoteRepository,
    createMockProjectRepository,
    createMockTaskRepository,
    makeNoteEntity,
    makeProjectEntity,
    makeTaskEntity,
} from '../../../../helpers/mocks';

describe('CreateNote UseCase', () => {
    const setup = () => {
        const noteRepository = createMockNoteRepository();
        const taskRepository = createMockTaskRepository();
        const projectRepository = createMockProjectRepository();
        const projectAccessService = new ProjectAccessService(projectRepository);
        const useCase = new CreateNote(noteRepository, taskRepository, projectAccessService);

        return { useCase, noteRepository, taskRepository, projectRepository };
    };

    it('should allow manager and collaborator to create a note', async () => {
        const { useCase, noteRepository, taskRepository, projectRepository } = setup();
        const note = makeNoteEntity();

        projectRepository.getById.mockResolvedValue(makeProjectEntity());
        taskRepository.getById.mockResolvedValue(makeTaskEntity({ projectId: 'project-1' }));
        noteRepository.create.mockResolvedValue(note);

        const [, dto] = CreateNoteDto.create({
            projectId: 'project-1',
            taskId: 'task-1',
            requesterId: 'collab-1',
            content: 'Nota de colaborador',
        });

        const result = await useCase.execute(dto!);

        expect(projectRepository.getById).toHaveBeenCalledWith('project-1');
        expect(taskRepository.getById).toHaveBeenCalledWith('task-1');
        expect(noteRepository.create).toHaveBeenCalledWith(dto);
        expect(result).toBe(note);
    });

    it('should throw 404 when requester is not a project member', async () => {
        const { useCase, noteRepository, taskRepository, projectRepository } = setup();
        projectRepository.getById.mockResolvedValue(makeProjectEntity());

        const [, dto] = CreateNoteDto.create({
            projectId: 'project-1',
            taskId: 'task-1',
            requesterId: 'stranger-1',
            content: 'Nota',
        });

        await expect(useCase.execute(dto!)).rejects.toMatchObject({
            statusCode: 404,
            message: 'Proyecto no encontrado',
        });
        expect(taskRepository.getById).not.toHaveBeenCalled();
        expect(noteRepository.create).not.toHaveBeenCalled();
    });

    it('should throw 404 when task does not belong to the project', async () => {
        const { useCase, noteRepository, taskRepository, projectRepository } = setup();
        projectRepository.getById.mockResolvedValue(makeProjectEntity());
        taskRepository.getById.mockResolvedValue(makeTaskEntity({ projectId: 'other-project' }));

        const [, dto] = CreateNoteDto.create({
            projectId: 'project-1',
            taskId: 'task-1',
            requesterId: 'manager-1',
            content: 'Nota',
        });

        await expect(useCase.execute(dto!)).rejects.toMatchObject({
            statusCode: 404,
            message: 'Tarea no encontrada',
        });
        expect(noteRepository.create).not.toHaveBeenCalled();
    });
});
