import { PasswordHasher } from '../../adapters/index.js';
import { DeleteProjectDto } from '../../dtos/project/index.js';
import { ProjectEntity } from '../../entities/project/index.js';
import { CustomError } from '../../errors/custom.error.js';
import {
    NoteRepository,
    ProjectRepository,
    TaskRepository,
    UserRepository,
} from '../../repositories/index.js';
import { ProjectAccessService } from '../../services/index.js';

export interface DeleteProjectUseCase {
    execute(dto: DeleteProjectDto): Promise<ProjectEntity>;
}

export class DeleteProject implements DeleteProjectUseCase {
    private readonly projectAccessService: ProjectAccessService;

    constructor(
        private readonly projectRepository: ProjectRepository,
        private readonly userRepository: UserRepository,
        private readonly passwordHasher: PasswordHasher,
        private readonly taskRepository: TaskRepository,
        private readonly noteRepository: NoteRepository,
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

        await this.noteRepository.deleteByProject(dto.id);
        await this.taskRepository.deleteByProject(dto.id);

        return this.projectRepository.delete(dto.id);
    }
}
