import { PasswordHasher } from '../../adapters';
import { DeleteProjectDto } from '../../dtos/project';
import { ProjectEntity } from '../../entities/project';
import { CustomError } from '../../errors/custom.error';
import { ProjectRepository, UserRepository } from '../../repositories';
import { ProjectAccessService } from '../../services';

export interface DeleteProjectUseCase {
    execute(dto: DeleteProjectDto): Promise<ProjectEntity>;
}

export class DeleteProject implements DeleteProjectUseCase {
    private readonly projectAccessService: ProjectAccessService;

    constructor(
        private readonly projectRepository: ProjectRepository,
        private readonly userRepository: UserRepository,
        private readonly passwordHasher: PasswordHasher,
        projectAccessService?: ProjectAccessService,
    ) {
        this.projectAccessService =
            projectAccessService ?? new ProjectAccessService(this.projectRepository);
    }

    async execute(dto: DeleteProjectDto): Promise<ProjectEntity> {
        await this.projectAccessService.getAsManager(
            dto.id,
            dto.requesterId,
            'Solo el manager puede eliminar el proyecto',
        );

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
