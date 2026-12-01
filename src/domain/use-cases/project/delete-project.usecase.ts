import { PasswordHasher } from '../../adapters';
import { DeleteProjectDto } from '../../dtos/project';
import { ProjectEntity } from '../../entities/project';
import { CustomError } from '../../errors/custom.error';
import { ProjectRepository, UserRepository } from '../../repositories';

export interface DeleteProjectUseCase {
    execute(dto: DeleteProjectDto): Promise<ProjectEntity>;
}

export class DeleteProject implements DeleteProjectUseCase {
    constructor(
        private readonly projectRepository: ProjectRepository,
        private readonly userRepository: UserRepository,
        private readonly passwordHasher: PasswordHasher,
    ) {}

    async execute(dto: DeleteProjectDto): Promise<ProjectEntity> {
        const project = await this.projectRepository.getById(dto.id);

        const isManager = project.managerId === dto.requesterId;
        const isCollaborator = project.collaboratorIds.includes(dto.requesterId);

        if (!isManager && !isCollaborator) {
            throw CustomError.notFound('Proyecto no encontrado');
        }

        if (!isManager) {
            throw CustomError.forbidden('Solo el manager puede eliminar el proyecto');
        }

        const credentials = await this.userRepository.getCredentialsById(dto.requesterId);
        const isValidPassword = await this.passwordHasher.compare(
            dto.password,
            credentials.password,
        );

        if (!isValidPassword) {
            throw CustomError.forbidden('Contraseña incorrecta');
        }

        return this.projectRepository.delete(dto.id);
    }
}
