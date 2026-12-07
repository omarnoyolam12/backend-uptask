import { TaskEntity } from '../../entities/task';
import { TaskRepository } from '../../repositories';
import { ProjectAccessService } from '../../services';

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
