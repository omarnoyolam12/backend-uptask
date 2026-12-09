import { NoteEntity } from '../../entities/note';
import { CustomError } from '../../errors/custom.error';
import { NoteRepository, TaskRepository } from '../../repositories';
import { ProjectAccessService } from '../../services';

export interface GetNotesUseCase {
    execute(taskId: string, projectId: string, requesterId: string): Promise<NoteEntity[]>;
}

export class GetNotes implements GetNotesUseCase {
    constructor(
        private readonly noteRepository: NoteRepository,
        private readonly taskRepository: TaskRepository,
        private readonly projectAccessService: ProjectAccessService,
    ) {}

    async execute(taskId: string, projectId: string, requesterId: string): Promise<NoteEntity[]> {
        await this.projectAccessService.getAsMember(projectId, requesterId);

        const task = await this.taskRepository.getById(taskId);
        if (task.projectId !== projectId) {
            throw CustomError.notFound('Tarea no encontrada');
        }

        return this.noteRepository.getByTask(taskId);
    }
}
