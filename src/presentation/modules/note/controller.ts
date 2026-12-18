import { Request, Response } from 'express';

import { CreateNoteDto, DeleteNoteDto, UpdateNoteDto } from '../../../domain/dtos/note/index.js';
import { NoteRepository, TaskRepository } from '../../../domain/repositories/index.js';
import { ProjectAccessService } from '../../../domain/services/index.js';
import {
    CreateNote,
    DeleteNote,
    GetNotes,
    UpdateNote,
} from '../../../domain/use-cases/note/index.js';
import { handleError } from '../../helpers/index.js';

interface NotesControllerDependencies {
    noteRepository: NoteRepository;
    taskRepository: TaskRepository;
    projectAccessService: ProjectAccessService;
}

export class NotesController {
    private readonly noteRepository: NoteRepository;
    private readonly taskRepository: TaskRepository;
    private readonly projectAccessService: ProjectAccessService;

    constructor(dependencies: NotesControllerDependencies) {
        this.noteRepository = dependencies.noteRepository;
        this.taskRepository = dependencies.taskRepository;
        this.projectAccessService = dependencies.projectAccessService;
    }

    public createNote = (req: Request, res: Response) => {
        const [error, createNoteDto] = CreateNoteDto.create({
            projectId: req.params.projectId,
            taskId: req.params.taskId,
            requesterId: req.userId,
            ...req.body,
        });
        if (error) return handleError(res, error);

        new CreateNote(this.noteRepository, this.taskRepository, this.projectAccessService)
            .execute(createNoteDto!)
            .then((note) =>
                res.status(201).json({
                    ok: true,
                    status: 201,
                    message: 'Nota creada correctamente',
                    data: note,
                }),
            )
            .catch((error) => handleError(res, error));
    };

    public getNotes = (req: Request, res: Response) => {
        new GetNotes(this.noteRepository, this.taskRepository, this.projectAccessService)
            .execute(req.params.taskId as string, req.params.projectId as string, req.userId!)
            .then((notes) =>
                res.status(200).json({
                    ok: true,
                    status: 200,
                    message: 'Notas obtenidas correctamente',
                    data: notes,
                }),
            )
            .catch((error) => handleError(res, error));
    };

    public updateNote = (req: Request, res: Response) => {
        const [error, updateNoteDto] = UpdateNoteDto.create({
            id: req.params.noteId,
            projectId: req.params.projectId,
            taskId: req.params.taskId,
            requesterId: req.userId,
            ...req.body,
        });
        if (error) return handleError(res, error);

        new UpdateNote(this.noteRepository, this.taskRepository, this.projectAccessService)
            .execute(updateNoteDto!)
            .then((note) =>
                res.status(200).json({
                    ok: true,
                    status: 200,
                    message: 'Nota actualizada correctamente',
                    data: note,
                }),
            )
            .catch((error) => handleError(res, error));
    };

    public deleteNote = (req: Request, res: Response) => {
        const [error, deleteNoteDto] = DeleteNoteDto.create({
            id: req.params.noteId,
            projectId: req.params.projectId,
            taskId: req.params.taskId,
            requesterId: req.userId,
        });
        if (error) return handleError(res, error);

        new DeleteNote(this.noteRepository, this.taskRepository, this.projectAccessService)
            .execute(deleteNoteDto!)
            .then((note) =>
                res.status(200).json({
                    ok: true,
                    status: 200,
                    message: 'Nota eliminada correctamente',
                    data: note,
                }),
            )
            .catch((error) => handleError(res, error));
    };
}
