import { TaskDatasource } from '../../domain/datasources/task.datasource.js';
import { CreateTaskDto, UpdateTaskDto, UpdateTaskStatusDto } from '../../domain/dtos/task/index.js';
import { TaskEntity, TaskStatus } from '../../domain/entities/task/index.js';
import { TaskRepository } from '../../domain/repositories/index.js';

export class TaskRepositoryImpl implements TaskRepository {
    constructor(private readonly datasource: TaskDatasource) {}

    create(dto: CreateTaskDto): Promise<TaskEntity> {
        return this.datasource.create(dto);
    }

    getByProject(projectId: string, status?: TaskStatus): Promise<TaskEntity[]> {
        return this.datasource.getByProject(projectId, status);
    }

    getById(id: string): Promise<TaskEntity> {
        return this.datasource.getById(id);
    }

    update(dto: UpdateTaskDto): Promise<TaskEntity> {
        return this.datasource.update(dto);
    }

    updateStatus(dto: UpdateTaskStatusDto): Promise<TaskEntity> {
        return this.datasource.updateStatus(dto);
    }

    delete(id: string): Promise<TaskEntity> {
        return this.datasource.delete(id);
    }

    deleteByProject(projectId: string): Promise<void> {
        return this.datasource.deleteByProject(projectId);
    }
}
