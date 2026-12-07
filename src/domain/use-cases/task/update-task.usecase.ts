import { UpdateTaskDto } from '../../dtos/task';
import { TaskEntity } from '../../entities/task';
import { TaskRepository } from '../../repositories';
import { ProjectAccessService } from '../../services';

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
