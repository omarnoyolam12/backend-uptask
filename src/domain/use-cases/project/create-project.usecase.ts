import { CreateProjectDto } from '../../dtos/project/index.js';
import { ProjectEntity } from '../../entities/project/index.js';
import { ProjectRepository } from '../../repositories/index.js';

export interface CreateProjectUseCase {
    execute(dto: CreateProjectDto): Promise<ProjectEntity>;
}

export class CreateProject implements CreateProjectUseCase {
    constructor(private readonly projectRepository: ProjectRepository) {}

    async execute(dto: CreateProjectDto): Promise<ProjectEntity> {
        return this.projectRepository.create(dto);
    }
}
