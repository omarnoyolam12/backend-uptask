import { UpdateProjectDto } from '../../dtos/project/index.js';
import { ProjectEntity } from '../../entities/project/index.js';
import { ProjectRepository } from '../../repositories/index.js';
import { ProjectAccessService } from '../../services/index.js';

export interface UpdateProjectUseCase {
    execute(dto: UpdateProjectDto): Promise<ProjectEntity>;
}

export class UpdateProject implements UpdateProjectUseCase {
    private readonly projectAccessService: ProjectAccessService;

    constructor(
        private readonly projectRepository: ProjectRepository,
        projectAccessService?: ProjectAccessService,
    ) {
        this.projectAccessService =
            projectAccessService ?? new ProjectAccessService(this.projectRepository);
    }

    async execute(dto: UpdateProjectDto): Promise<ProjectEntity> {
        await this.projectAccessService.getAsManager(
            dto.id,
            dto.requesterId,
            'Solo el manager puede editar el proyecto',
        );

        return this.projectRepository.update(dto);
    }
}
