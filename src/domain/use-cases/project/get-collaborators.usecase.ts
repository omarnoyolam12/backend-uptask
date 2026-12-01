import { UserSummaryEntity } from '../../entities/users';
import { CustomError } from '../../errors/custom.error';
import { ProjectRepository, UserRepository } from '../../repositories';

export interface GetCollaboratorsUseCase {
    execute(projectId: string, requesterId: string): Promise<UserSummaryEntity[]>;
}

export class GetCollaborators implements GetCollaboratorsUseCase {
    constructor(
        private readonly projectRepository: ProjectRepository,
        private readonly userRepository: UserRepository,
    ) {}

    async execute(projectId: string, requesterId: string): Promise<UserSummaryEntity[]> {
        const project = await this.projectRepository.getById(projectId);

        const isMember =
            project.managerId === requesterId || project.collaboratorIds.includes(requesterId);

        if (!isMember) {
            throw CustomError.notFound('Proyecto no encontrado');
        }

        const memberIds = [project.managerId, ...project.collaboratorIds];
        return this.userRepository.getSummariesByIds(memberIds);
    }
}
