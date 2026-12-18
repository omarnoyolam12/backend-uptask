import { CreateTaskDto, UpdateTaskDto, UpdateTaskStatusDto } from '../dtos/task/index.js';
import { TaskEntity, TaskStatus } from '../entities/task/index.js';

export abstract class TaskDatasource {
    abstract create(dto: CreateTaskDto): Promise<TaskEntity>;
    abstract getByProject(projectId: string, status?: TaskStatus): Promise<TaskEntity[]>;
    abstract getById(id: string): Promise<TaskEntity>;
    abstract update(dto: UpdateTaskDto): Promise<TaskEntity>;
    abstract updateStatus(dto: UpdateTaskStatusDto): Promise<TaskEntity>;
    abstract delete(id: string): Promise<TaskEntity>;
    abstract deleteByProject(projectId: string): Promise<void>;
}
