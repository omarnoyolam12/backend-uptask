import { CreateNoteDto } from '../../dtos/note';
import { NoteEntity } from '../../entities/note';
import { CustomError } from '../../errors/custom.error';
import { NoteRepository, TaskRepository } from '../../repositories';
import { ProjectAccessService } from '../../services';

export interface CreateNoteUseCase {
    execute(dto: CreateNoteDto): Promise<NoteEntity>;
}

export class CreateNote implements CreateNoteUseCase {
    constructor(
        private readonly noteRepository: NoteRepository,
        private readonly taskRepository: TaskRepository,
        private readonly projectAccessService: ProjectAccessService,
    ) {}

    async execute(dto: CreateNoteDto): Promise<NoteEntity> {
        await this.projectAccessService.getAsMember(dto.projectId, dto.requesterId);

        const task = await this.taskRepository.getById(dto.taskId);
        if (task.projectId !== dto.projectId) {
            throw CustomError.notFound('Tarea no encontrada');
        }

        return this.noteRepository.create(dto);
    }
}
