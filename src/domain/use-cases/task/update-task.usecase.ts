import { UpdateTaskDto } from '../../dtos/task/index.js';
import { TaskEntity } from '../../entities/task/index.js';
import { TaskRepository } from '../../repositories/index.js';
import { ProjectAccessService } from '../../services/index.js';

export interface UpdateTaskUseCase {
    execute(dto: UpdateTaskDto): Promise<TaskEntity>;
}

export class UpdateTask implements UpdateTaskUseCase {
    constructor(
        private readonly taskRepository: TaskRepository,
        private readonly projectAccessService: ProjectAccessService,
    ) {}

    async execute(dto: UpdateTaskDto): Promise<TaskEntity> {
        await this.projectAccessService.getAsManager(dto.projectId, dto.requesterId);

        return this.taskRepository.update(dto);
    }
}
