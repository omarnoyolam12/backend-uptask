import { UpdateTaskStatusDto } from '../../dtos/task';
import { TaskEntity } from '../../entities/task';
import { TaskRepository } from '../../repositories';
import { ProjectAccessService } from '../../services';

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
