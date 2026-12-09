import { jest } from '@jest/globals';
import { Request, Response } from 'express';
import { CustomError } from '../../../../../src/domain/errors/custom.error';
import { ProjectAccessService } from '../../../../../src/domain/services';
import { NotesController } from '../../../../../src/presentation/modules/note/controller';
import {
    createMockNoteRepository,
    createMockProjectRepository,
    createMockTaskRepository,
    makeNoteEntity,
    makeProjectEntity,
    makeTaskEntity,
    makeUserSummaryEntity,
} from '../../../../helpers/mocks';

const flushPromises = () => new Promise((resolve) => setImmediate(resolve));

const createMockRes = () => {
    const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
    };
    return res as unknown as Response & { status: jest.Mock; json: jest.Mock };
};

describe('NotesController', () => {
    const setup = () => {
        const noteRepository = createMockNoteRepository();
        const taskRepository = createMockTaskRepository();
        const projectRepository = createMockProjectRepository();
        const projectAccessService = new ProjectAccessService(projectRepository);

        const controller = new NotesController({
            noteRepository,
            taskRepository,
            projectAccessService,
        });

        return {
            controller,
            noteRepository,
            taskRepository,
            projectRepository,
        };
    };

    it('createNote should create note and return 201', async () => {
        const { controller, noteRepository, taskRepository, projectRepository } = setup();
        const note = makeNoteEntity();
        projectRepository.getById.mockResolvedValue(makeProjectEntity());
        taskRepository.getById.mockResolvedValue(makeTaskEntity());
        noteRepository.create.mockResolvedValue(note);

        const req = {
            params: { projectId: 'project-1', taskId: 'task-1' },
            userId: 'manager-1',
            body: { content: 'Nota de prueba' },
        } as unknown as Request;
        const res = createMockRes();

        controller.createNote(req, res);
        await flushPromises();

        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith({
            ok: true,
            status: 201,
            message: 'Nota creada correctamente',
            data: note,
        });
    });

    it('createNote should return 400 when DTO validation fails', () => {
        const { controller, noteRepository } = setup();
        const req = {
            params: { projectId: 'project-1', taskId: 'task-1' },
            userId: 'manager-1',
            body: { content: '   ' },
        } as unknown as Request;
        const res = createMockRes();

        controller.createNote(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ error: 'El contenido de la nota es requerido' });
        expect(noteRepository.create).not.toHaveBeenCalled();
    });

    it('getNotes should return notes and 200', async () => {
        const { controller, noteRepository, taskRepository, projectRepository } = setup();
        const notes = [makeNoteEntity()];
        projectRepository.getById.mockResolvedValue(makeProjectEntity());
        taskRepository.getById.mockResolvedValue(makeTaskEntity());
        noteRepository.getByTask.mockResolvedValue(notes);

        const req = {
            params: { projectId: 'project-1', taskId: 'task-1' },
            userId: 'collab-1',
        } as unknown as Request;
        const res = createMockRes();

        controller.getNotes(req, res);
        await flushPromises();

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            ok: true,
            status: 200,
            message: 'Notas obtenidas correctamente',
            data: notes,
        });
    });

    it('updateNote should update note and return 200', async () => {
        const { controller, noteRepository, taskRepository, projectRepository } = setup();
        const existing = makeNoteEntity({
            author: makeUserSummaryEntity({ id: 'collab-1' }),
        });
        const updated = makeNoteEntity({
            content: 'Nota editada',
            author: makeUserSummaryEntity({ id: 'collab-1' }),
        });
        projectRepository.getById.mockResolvedValue(makeProjectEntity());
        taskRepository.getById.mockResolvedValue(makeTaskEntity());
        noteRepository.getById.mockResolvedValue(existing);
        noteRepository.update.mockResolvedValue(updated);

        const req = {
            params: { projectId: 'project-1', taskId: 'task-1', noteId: 'note-1' },
            userId: 'collab-1',
            body: { content: 'Nota editada' },
        } as unknown as Request;
        const res = createMockRes();

        controller.updateNote(req, res);
        await flushPromises();

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            ok: true,
            status: 200,
            message: 'Nota actualizada correctamente',
            data: updated,
        });
    });

    it('updateNote should return 400 when DTO validation fails', () => {
        const { controller, noteRepository } = setup();
        const req = {
            params: { projectId: 'project-1', taskId: 'task-1', noteId: 'note-1' },
            userId: 'collab-1',
            body: {},
        } as unknown as Request;
        const res = createMockRes();

        controller.updateNote(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(noteRepository.update).not.toHaveBeenCalled();
    });

    it('deleteNote should delete note and return 200', async () => {
        const { controller, noteRepository, taskRepository, projectRepository } = setup();
        const note = makeNoteEntity({
            author: makeUserSummaryEntity({ id: 'collab-1' }),
        });
        projectRepository.getById.mockResolvedValue(makeProjectEntity());
        taskRepository.getById.mockResolvedValue(makeTaskEntity());
        noteRepository.getById.mockResolvedValue(note);
        noteRepository.delete.mockResolvedValue(note);

        const req = {
            params: { projectId: 'project-1', taskId: 'task-1', noteId: 'note-1' },
            userId: 'collab-1',
        } as unknown as Request;
        const res = createMockRes();

        controller.deleteNote(req, res);
        await flushPromises();

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            ok: true,
            status: 200,
            message: 'Nota eliminada correctamente',
            data: note,
        });
    });

    it('deleteNote should return 400 when DTO validation fails and handle use-case errors', async () => {
        const { controller, noteRepository, taskRepository, projectRepository } = setup();
        const badReq = {
            params: { projectId: 'project-1', taskId: 'task-1', noteId: ' ' },
            userId: 'collab-1',
        } as unknown as Request;
        const badRes = createMockRes();

        controller.deleteNote(badReq, badRes);
        expect(badRes.status).toHaveBeenCalledWith(400);

        projectRepository.getById.mockResolvedValue(makeProjectEntity());
        taskRepository.getById.mockResolvedValue(makeTaskEntity());
        noteRepository.getById.mockRejectedValue(CustomError.notFound('Nota no encontrada'));

        const req = {
            params: { projectId: 'project-1', taskId: 'task-1', noteId: 'note-1' },
            userId: 'collab-1',
        } as unknown as Request;
        const res = createMockRes();

        controller.deleteNote(req, res);
        await flushPromises();

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ error: 'Nota no encontrada' });
    });
});
