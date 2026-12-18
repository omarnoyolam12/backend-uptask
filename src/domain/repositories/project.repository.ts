import { CreateProjectDto, UpdateProjectDto } from '../dtos/project/index.js';
import { ProjectEntity } from '../entities/project/index.js';

export abstract class ProjectRepository {
    abstract create(dto: CreateProjectDto): Promise<ProjectEntity>;
    abstract getAllByUser(userId: string): Promise<ProjectEntity[]>;
    abstract getById(id: string): Promise<ProjectEntity>;
    abstract update(dto: UpdateProjectDto): Promise<ProjectEntity>;
    abstract delete(id: string): Promise<ProjectEntity>;
    abstract addCollaborator(projectId: string, userId: string): Promise<ProjectEntity>;
    abstract removeCollaborator(projectId: string, userId: string): Promise<ProjectEntity>;
}
