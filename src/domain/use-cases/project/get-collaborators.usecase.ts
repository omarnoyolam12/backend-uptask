import { UserSummaryEntity } from '../../entities/users/index.js';
import { ProjectRepository, UserRepository } from '../../repositories/index.js';
import { ProjectAccessService } from '../../services/index.js';

export interface GetCollaboratorsUseCase {
    execute(projectId: string, requesterId: string): Promise<UserSummaryEntity[]>;
}

export class GetCollaborators implements GetCollaboratorsUseCase {
    private readonly projectAccessService: ProjectAccessService;

    constructor(
        private readonly projectRepository: ProjectRepository,
        private readonly userRepository: UserRepository,
        projectAccessService?: ProjectAccessService,
    ) {
        this.projectAccessService =
            projectAccessService ?? new ProjectAccessService(this.projectRepository);
    }

    async execute(projectId: string, requesterId: string): Promise<UserSummaryEntity[]> {
        const project = await this.projectAccessService.getAsMember(projectId, requesterId);

        const memberIds = [project.managerId, ...project.collaboratorIds];
        return this.userRepository.getSummariesByIds(memberIds);
    }
}
