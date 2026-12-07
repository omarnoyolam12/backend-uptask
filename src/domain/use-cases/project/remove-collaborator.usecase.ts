import { RemoveCollaboratorDto } from '../../dtos/project';
import { ProjectEntity } from '../../entities/project';
import { CustomError } from '../../errors/custom.error';
import { ProjectRepository } from '../../repositories';
import { ProjectAccessService } from '../../services';

export interface RemoveCollaboratorUseCase {
    execute(dto: RemoveCollaboratorDto): Promise<ProjectEntity>;
}

export class RemoveCollaborator implements RemoveCollaboratorUseCase {
    private readonly projectAccessService: ProjectAccessService;

    constructor(
        private readonly projectRepository: ProjectRepository,
        projectAccessService?: ProjectAccessService,
    ) {
        this.projectAccessService =
            projectAccessService ?? new ProjectAccessService(this.projectRepository);
    }

    async execute(dto: RemoveCollaboratorDto): Promise<ProjectEntity> {
        const project = await this.projectAccessService.getAsManager(
            dto.projectId,
            dto.requesterId,
            'Solo el manager puede eliminar colaboradores',
        );

        if (!project.collaboratorIds.includes(dto.userId)) {
            throw CustomError.notFound('El usuario no es colaborador del proyecto');
        }

        return this.projectRepository.removeCollaborator(dto.projectId, dto.userId);
    }
}
