import { UpdateProjectDto } from '../../dtos/project';
import { ProjectEntity } from '../../entities/project';
import { CustomError } from '../../errors/custom.error';
import { ProjectRepository } from '../../repositories';

export interface UpdateProjectUseCase {
    execute(dto: UpdateProjectDto): Promise<ProjectEntity>;
}

export class UpdateProject implements UpdateProjectUseCase {
    constructor(private readonly projectRepository: ProjectRepository) {}

    async execute(dto: UpdateProjectDto): Promise<ProjectEntity> {
        const project = await this.projectRepository.getById(dto.id);

        const isManager = project.managerId === dto.requesterId;
        const isCollaborator = project.collaboratorIds.includes(dto.requesterId);

        if (!isManager && !isCollaborator) {
            throw CustomError.notFound('Proyecto no encontrado');
        }

        if (!isManager) {
            throw CustomError.forbidden('Solo el manager puede editar el proyecto');
        }

        return this.projectRepository.update(dto);
    }
}
