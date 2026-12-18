import { ProjectDatasource } from '../../domain/datasources/project.datasource.js';
import { CreateProjectDto, UpdateProjectDto } from '../../domain/dtos/project/index.js';
import { ProjectEntity } from '../../domain/entities/project/index.js';
import { ProjectRepository } from '../../domain/repositories/index.js';

export class ProjectRepositoryImpl implements ProjectRepository {
    constructor(private readonly datasource: ProjectDatasource) {}

    create(dto: CreateProjectDto): Promise<ProjectEntity> {
        return this.datasource.create(dto);
    }

    getAllByUser(userId: string): Promise<ProjectEntity[]> {
        return this.datasource.getAllByUser(userId);
    }

    getById(id: string): Promise<ProjectEntity> {
        return this.datasource.getById(id);
    }

    update(dto: UpdateProjectDto): Promise<ProjectEntity> {
        return this.datasource.update(dto);
    }

    delete(id: string): Promise<ProjectEntity> {
        return this.datasource.delete(id);
    }

    addCollaborator(projectId: string, userId: string): Promise<ProjectEntity> {
        return this.datasource.addCollaborator(projectId, userId);
    }

    removeCollaborator(projectId: string, userId: string): Promise<ProjectEntity> {
        return this.datasource.removeCollaborator(projectId, userId);
    }
}
