import { CustomError } from '../../errors/custom.error';

export interface ProjectEntityOptions {
    id: string;
    name: string;
    client: string;
    description?: string;
    deadline?: Date;
    managerId: string;
    collaboratorIds: string[];
    createdAt: Date;
    updatedAt: Date;
}

const extractId = (value: any): string | undefined => {
    if (!value) return undefined;
    if (typeof value === 'string') return value;
    if (typeof value.toHexString === 'function') return value.toString();
    if (typeof value === 'object') return (value.id || value._id)?.toString();
    return String(value);
};

export class ProjectEntity {
    public readonly id: string;
    public readonly name: string;
    public readonly client: string;
    public readonly description?: string;
    public readonly deadline?: Date;
    public readonly managerId: string;
    public readonly collaboratorIds: string[];
    public readonly createdAt: Date;
    public readonly updatedAt: Date;

    constructor(options: ProjectEntityOptions) {
        this.id = options.id;
        this.name = options.name;
        this.client = options.client;
        this.description = options.description;
        this.deadline = options.deadline;
        this.managerId = options.managerId;
        this.collaboratorIds = options.collaboratorIds;
        this.createdAt = options.createdAt;
        this.updatedAt = options.updatedAt;
    }

    public static fromObject(object: Record<string, any>): ProjectEntity {
        const {
            id,
            _id,
            name,
            client,
            description,
            deadline,
            manager,
            collaborators,
            createdAt,
            updatedAt,
        } = object;

        const projectId = (id || _id)?.toString();
        const resolvedManagerId = extractId(manager);
        const resolvedCollaboratorIds = Array.isArray(collaborators)
            ? collaborators.map(extractId).filter((cid): cid is string => Boolean(cid))
            : [];

        if (!projectId) throw CustomError.internalServer('El id es requerido');
        if (!name) throw CustomError.internalServer('El nombre del proyecto es requerido');
        if (!client) throw CustomError.internalServer('El cliente es requerido');
        if (!resolvedManagerId) throw CustomError.internalServer('El id del manager es requerido');
        if (!createdAt) throw CustomError.internalServer('La fecha de creación es requerida');
        if (!updatedAt) throw CustomError.internalServer('La fecha de actualización es requerida');

        return new ProjectEntity({
            id: projectId,
            name,
            client,
            description,
            deadline: deadline
                ? deadline instanceof Date
                    ? deadline
                    : new Date(deadline)
                : undefined,
            managerId: resolvedManagerId,
            collaboratorIds: resolvedCollaboratorIds,
            createdAt: createdAt instanceof Date ? createdAt : new Date(createdAt),
            updatedAt: updatedAt instanceof Date ? updatedAt : new Date(updatedAt),
        });
    }
}
