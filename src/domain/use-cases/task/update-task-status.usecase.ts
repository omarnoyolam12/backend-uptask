import { UpdateTaskStatusDto } from '../../dtos/task/index.js';
import { TaskEntity } from '../../entities/task/index.js';
import { TaskRepository } from '../../repositories/index.js';
import { ProjectAccessService } from '../../services/index.js';

export interface UpdateTaskStatusUseCase {
    execute(dto: UpdateTaskStatusDto): Promise<TaskEntity>;
}

export class UpdateTaskStatus implements UpdateTaskStatusUseCase {
    constructor(
        private readonly taskRepository: TaskRepository,
        private readonly projectAccessService: ProjectAccessService,
    ) {}

    async execute(dto: UpdateTaskStatusDto): Promise<TaskEntity> {
        await this.projectAccessService.getAsMember(dto.projectId, dto.requesterId);

        return this.taskRepository.updateStatus(dto);
    }
}
