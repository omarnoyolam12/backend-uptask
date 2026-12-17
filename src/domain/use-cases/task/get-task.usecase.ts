import { TaskEntity } from '../../entities/task/index.js';
import { TaskRepository } from '../../repositories/index.js';
import { ProjectAccessService } from '../../services/index.js';

export interface GetTaskUseCase {
    execute(id: string, projectId: string, requesterId: string): Promise<TaskEntity>;
}

export class GetTask implements GetTaskUseCase {
    constructor(
        private readonly taskRepository: TaskRepository,
        private readonly projectAccessService: ProjectAccessService,
    ) {}

    async execute(id: string, projectId: string, requesterId: string): Promise<TaskEntity> {
        await this.projectAccessService.getAsMember(projectId, requesterId);

        return this.taskRepository.getById(id);
    }
}
