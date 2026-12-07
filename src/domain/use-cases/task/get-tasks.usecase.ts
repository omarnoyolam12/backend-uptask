import { GetTasksDto } from '../../dtos/task';
import { TaskEntity } from '../../entities/task';
import { TaskRepository } from '../../repositories';
import { ProjectAccessService } from '../../services';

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
