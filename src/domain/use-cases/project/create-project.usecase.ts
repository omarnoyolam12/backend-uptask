import { CreateProjectDto } from '../../dtos/project';
import { ProjectEntity } from '../../entities/project';
import { ProjectRepository } from '../../repositories';

export interface CreateProjectUseCase {
    execute(dto: CreateProjectDto): Promise<ProjectEntity>;
}

export class CreateProject implements CreateProjectUseCase {
    constructor(private readonly projectRepository: ProjectRepository) {}

    async execute(dto: CreateProjectDto): Promise<ProjectEntity> {
        return this.projectRepository.create(dto);
    }
}
