import { AddCollaboratorDto } from '../../dtos/project/index.js';
import { ProjectEntity } from '../../entities/project/index.js';
import { CustomError } from '../../errors/custom.error.js';
import { ProjectRepository, UserRepository } from '../../repositories/index.js';
import { ProjectAccessService } from '../../services/index.js';

export interface AddCollaboratorUseCase {
    execute(dto: AddCollaboratorDto): Promise<ProjectEntity>;
}

export class AddCollaborator implements AddCollaboratorUseCase {
    private readonly projectAccessService: ProjectAccessService;

    constructor(
        private readonly projectRepository: ProjectRepository,
        private readonly userRepository: UserRepository,
        projectAccessService?: ProjectAccessService,
    ) {
        this.projectAccessService =
            projectAccessService ?? new ProjectAccessService(this.projectRepository);
    }

    async execute(dto: AddCollaboratorDto): Promise<ProjectEntity> {
        const project = await this.projectAccessService.getAsManager(
            dto.projectId,
            dto.requesterId,
            'Solo el manager puede agregar colaboradores',
        );

        if (dto.userId === project.managerId) {
            throw CustomError.badRequest('El manager ya forma parte del proyecto');
        }

        if (project.collaboratorIds.includes(dto.userId)) {
            throw CustomError.badRequest('El usuario ya es colaborador del proyecto');
        }

        const user = await this.userRepository.getById(dto.userId);
        if (!user.isConfirmed) {
            throw CustomError.badRequest('El usuario no ha confirmado su cuenta');
        }

        return this.projectRepository.addCollaborator(dto.projectId, dto.userId);
    }
}
