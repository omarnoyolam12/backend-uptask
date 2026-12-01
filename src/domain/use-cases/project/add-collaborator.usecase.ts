import { AddCollaboratorDto } from '../../dtos/project';
import { ProjectEntity } from '../../entities/project';
import { CustomError } from '../../errors/custom.error';
import { ProjectRepository, UserRepository } from '../../repositories';

export interface AddCollaboratorUseCase {
    execute(dto: AddCollaboratorDto): Promise<ProjectEntity>;
}

export class AddCollaborator implements AddCollaboratorUseCase {
    constructor(
        private readonly projectRepository: ProjectRepository,
        private readonly userRepository: UserRepository,
    ) {}

    async execute(dto: AddCollaboratorDto): Promise<ProjectEntity> {
        const project = await this.projectRepository.getById(dto.projectId);

        const isManager = project.managerId === dto.requesterId;
        const isCollaborator = project.collaboratorIds.includes(dto.requesterId);

        if (!isManager && !isCollaborator) {
            throw CustomError.notFound('Proyecto no encontrado');
        }

        if (!isManager) {
            throw CustomError.forbidden('Solo el manager puede agregar colaboradores');
        }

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
