import { TaskEntity } from '../../entities/task';
import { NoteRepository, TaskRepository } from '../../repositories';
import { ProjectAccessService } from '../../services';

export interface DeleteTaskUseCase {
    execute(id: string, projectId: string, requesterId: string): Promise<TaskEntity>;
}

export class DeleteTask implements DeleteTaskUseCase {
    constructor(
        private readonly taskRepository: TaskRepository,
        private readonly projectAccessService: ProjectAccessService,
        private readonly noteRepository: NoteRepository,
    ) {}

    async execute(id: string, projectId: string, requesterId: string): Promise<TaskEntity> {
        await this.projectAccessService.getAsManager(projectId, requesterId);

        await this.noteRepository.deleteByTask(id);

        return this.taskRepository.delete(id);
    }
}
