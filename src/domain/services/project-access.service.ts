import { ProjectEntity } from '../entities/project/index.js';
import { CustomError } from '../errors/custom.error.js';
import { ProjectRepository } from '../repositories/index.js';

export class ProjectAccessService {
    constructor(private readonly projectRepository: ProjectRepository) {}

    async getAsMember(projectId: string, userId: string): Promise<ProjectEntity> {
        const project = await this.projectRepository.getById(projectId);
        if (!project.isMember(userId)) {
            throw CustomError.notFound('Proyecto no encontrado');
        }
        return project;
    }

    async getAsManager(
        projectId: string,
        userId: string,
        forbiddenMessage = 'Solo el manager puede realizar esta acción',
    ): Promise<ProjectEntity> {
        const project = await this.getAsMember(projectId, userId);
        if (!project.isManager(userId)) {
            throw CustomError.forbidden(forbiddenMessage);
        }
        return project;
    }
}
