import { ProjectEntity } from '../../entities/project';
import { ProjectRepository } from '../../repositories';

export interface GetMyProjectsUseCase {
    execute(userId: string): Promise<ProjectEntity[]>;
}

export class GetMyProjects implements GetMyProjectsUseCase {
    constructor(private readonly projectRepository: ProjectRepository) {}

    async execute(userId: string): Promise<ProjectEntity[]> {
        return this.projectRepository.getAllByUser(userId);
    }
}
