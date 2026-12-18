import { CustomError } from '../../errors/custom.error.js';
import { extractId } from '../../helpers/index.js';
import { UserSummaryEntity } from '../users/index.js';

export interface NoteEntityOptions {
    id: string;
    content: string;
    taskId: string;
    projectId: string;
    author: UserSummaryEntity;
    createdAt: Date;
    updatedAt: Date;
}

export class NoteEntity {
    public readonly id: string;
    public readonly content: string;
    public readonly taskId: string;
    public readonly projectId: string;
    public readonly author: UserSummaryEntity;
    public readonly createdAt: Date;
    public readonly updatedAt: Date;

    constructor(options: NoteEntityOptions) {
        this.id = options.id;
        this.content = options.content;
        this.taskId = options.taskId;
        this.projectId = options.projectId;
        this.author = options.author;
        this.createdAt = options.createdAt;
        this.updatedAt = options.updatedAt;
    }

    public static fromObject(object: Record<string, any>): NoteEntity {
        const { id, _id, content, task, taskId, project, projectId, author, createdAt, updatedAt } =
            object;

        const noteId = extractId(id ?? _id);
        const resolvedTaskId = extractId(task ?? taskId);
        const resolvedProjectId = extractId(project ?? projectId);

        if (!noteId) throw CustomError.internalServer('El id es requerido');
        if (!content || typeof content !== 'string') {
            throw CustomError.internalServer('El contenido de la nota es requerido');
        }
        if (!resolvedTaskId) throw CustomError.internalServer('El id de la tarea es requerido');
        if (!resolvedProjectId) throw CustomError.internalServer('El id del proyecto es requerido');
        if (!author || typeof author !== 'object') {
            throw CustomError.internalServer('El autor de la nota es requerido');
        }
        if (!createdAt) throw CustomError.internalServer('La fecha de creación es requerida');
        if (!updatedAt) throw CustomError.internalServer('La fecha de actualización es requerida');

        const resolvedAuthor =
            author instanceof UserSummaryEntity
                ? author
                : UserSummaryEntity.fromObject(author as Record<string, any>);

        return new NoteEntity({
            id: noteId,
            content,
            taskId: resolvedTaskId,
            projectId: resolvedProjectId,
            author: resolvedAuthor,
            createdAt:
                createdAt instanceof Date ? createdAt : new Date(createdAt as string | number),
            updatedAt:
                updatedAt instanceof Date ? updatedAt : new Date(updatedAt as string | number),
        });
    }
}
