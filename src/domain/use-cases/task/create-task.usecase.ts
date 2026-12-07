import { CreateTaskDto } from '../../dtos/task';
import { TaskEntity } from '../../entities/task';
import { TaskRepository } from '../../repositories';
import { ProjectAccessService } from '../../services';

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
