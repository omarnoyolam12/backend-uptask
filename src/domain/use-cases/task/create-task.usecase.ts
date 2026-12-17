import { CreateTaskDto } from '../../dtos/task/index.js';
import { TaskEntity } from '../../entities/task/index.js';
import { TaskRepository } from '../../repositories/index.js';
import { ProjectAccessService } from '../../services/index.js';

export interface CreateTaskUseCase {
    execute(dto: CreateTaskDto): Promise<TaskEntity>;
}

export class CreateTask implements CreateTaskUseCase {
    constructor(
        private readonly taskRepository: TaskRepository,
        private readonly projectAccessService: ProjectAccessService,
    ) {}

    async execute(dto: CreateTaskDto): Promise<TaskEntity> {
        await this.projectAccessService.getAsManager(dto.projectId, dto.requesterId);

        return this.taskRepository.create(dto);
    }
}
