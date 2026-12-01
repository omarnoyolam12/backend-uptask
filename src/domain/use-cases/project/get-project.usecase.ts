import { ProjectEntity } from '../../entities/project';
import { CustomError } from '../../errors/custom.error';
import { ProjectRepository } from '../../repositories';

export interface GetProjectUseCase {
    execute(projectId: string, requesterId: string): Promise<ProjectEntity>;
}

export class GetProject implements GetProjectUseCase {
    constructor(private readonly projectRepository: ProjectRepository) {}

    async execute(projectId: string, requesterId: string): Promise<ProjectEntity> {
        const project = await this.projectRepository.getById(projectId);

        const isMember =
            project.managerId === requesterId || project.collaboratorIds.includes(requesterId);

        if (!isMember) {
            throw CustomError.notFound('Proyecto no encontrado');
        }

        return project;
    }
}
