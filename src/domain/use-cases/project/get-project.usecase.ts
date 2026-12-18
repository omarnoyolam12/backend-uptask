import { ProjectEntity } from '../../entities/project/index.js';
import { ProjectRepository } from '../../repositories/index.js';
import { ProjectAccessService } from '../../services/index.js';

export interface GetProjectUseCase {
    execute(projectId: string, requesterId: string): Promise<ProjectEntity>;
}

export class GetProject implements GetProjectUseCase {
    private readonly projectAccessService: ProjectAccessService;

    constructor(
        private readonly projectRepository: ProjectRepository,
        projectAccessService?: ProjectAccessService,
    ) {
        this.projectAccessService =
            projectAccessService ?? new ProjectAccessService(this.projectRepository);
    }

    async execute(projectId: string, requesterId: string): Promise<ProjectEntity> {
        return this.projectAccessService.getAsMember(projectId, requesterId);
    }
}
