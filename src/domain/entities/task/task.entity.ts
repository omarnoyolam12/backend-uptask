import { CustomError } from '../../errors/custom.error.js';
import { extractId } from '../../helpers/index.js';
import { TASK_STATUS_VALUES, TaskStatus } from './task-status.js';

export interface TaskEntityOptions {
    id: string;
    name: string;
    description?: string;
    status: TaskStatus;
    projectId: string;
    createdAt: Date;
    updatedAt: Date;
}

export class TaskEntity {
    public readonly id: string;
    public readonly name: string;
    public readonly description?: string;
    public readonly status: TaskStatus;
    public readonly projectId: string;
    public readonly createdAt: Date;
    public readonly updatedAt: Date;

    constructor(options: TaskEntityOptions) {
        this.id = options.id;
        this.name = options.name;
        this.description = options.description;
        this.status = options.status;
        this.projectId = options.projectId;
        this.createdAt = options.createdAt;
        this.updatedAt = options.updatedAt;
    }

    public static fromObject(object: Record<string, any>): TaskEntity {
        const { id, _id, name, description, status, project, projectId, createdAt, updatedAt } =
            object;

        const taskId = extractId(id ?? _id);
        const resolvedProjectId = extractId(project ?? projectId);

        if (!taskId) throw CustomError.internalServer('El id es requerido');
        if (!name || typeof name !== 'string') {
            throw CustomError.internalServer('El nombre de la tarea es requerido');
        }
        if (
            !status ||
            typeof status !== 'string' ||
            !TASK_STATUS_VALUES.includes(status as TaskStatus)
        ) {
            throw CustomError.internalServer('El estado de la tarea no es válido');
        }
        if (!resolvedProjectId) throw CustomError.internalServer('El id del proyecto es requerido');
        if (!createdAt) throw CustomError.internalServer('La fecha de creación es requerida');
        if (!updatedAt) throw CustomError.internalServer('La fecha de actualización es requerida');

        return new TaskEntity({
            id: taskId,
            name,
            description: typeof description === 'string' ? description : undefined,
            status: status as TaskStatus,
            projectId: resolvedProjectId,
            createdAt:
                createdAt instanceof Date ? createdAt : new Date(createdAt as string | number),
            updatedAt:
                updatedAt instanceof Date ? updatedAt : new Date(updatedAt as string | number),
        });
    }
}
