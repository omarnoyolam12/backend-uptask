import { GetTasksDto } from '../../dtos/task/index.js';
import { TaskEntity } from '../../entities/task/index.js';
import { TaskRepository } from '../../repositories/index.js';
import { ProjectAccessService } from '../../services/index.js';

export interface GetTasksUseCase {
    execute(dto: GetTasksDto): Promise<TaskEntity[]>;
}

export class GetTasks implements GetTasksUseCase {
    constructor(
        private readonly taskRepository: TaskRepository,
        private readonly projectAccessService: ProjectAccessService,
    ) {}

    async execute(dto: GetTasksDto): Promise<TaskEntity[]> {
        await this.projectAccessService.getAsMember(dto.projectId, dto.requesterId);

        return this.taskRepository.getByProject(dto.projectId, dto.status);
    }
}
