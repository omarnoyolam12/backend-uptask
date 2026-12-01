import { RemoveCollaboratorDto } from '../../dtos/project';
import { ProjectEntity } from '../../entities/project';
import { CustomError } from '../../errors/custom.error';
import { ProjectRepository } from '../../repositories';

export interface RemoveCollaboratorUseCase {
    execute(dto: RemoveCollaboratorDto): Promise<ProjectEntity>;
}

export class RemoveCollaborator implements RemoveCollaboratorUseCase {
    constructor(private readonly projectRepository: ProjectRepository) {}

    async execute(dto: RemoveCollaboratorDto): Promise<ProjectEntity> {
        const project = await this.projectRepository.getById(dto.projectId);

        const isManager = project.managerId === dto.requesterId;
        const isCollaborator = project.collaboratorIds.includes(dto.requesterId);

        if (!isManager && !isCollaborator) {
            throw CustomError.notFound('Proyecto no encontrado');
        }

        if (!isManager) {
            throw CustomError.forbidden('Solo el manager puede eliminar colaboradores');
        }

        if (!project.collaboratorIds.includes(dto.userId)) {
            throw CustomError.notFound('El usuario no es colaborador del proyecto');
        }

        return this.projectRepository.removeCollaborator(dto.projectId, dto.userId);
    }
}
