import { UpdateNoteDto } from '../../dtos/note';
import { NoteEntity } from '../../entities/note';
import { CustomError } from '../../errors/custom.error';
import { NoteRepository, TaskRepository } from '../../repositories';
import { ProjectAccessService } from '../../services';

export interface UpdateNoteUseCase {
    execute(dto: UpdateNoteDto): Promise<NoteEntity>;
}

export class UpdateNote implements UpdateNoteUseCase {
    constructor(
        private readonly noteRepository: NoteRepository,
        private readonly taskRepository: TaskRepository,
        private readonly projectAccessService: ProjectAccessService,
    ) {}

    async execute(dto: UpdateNoteDto): Promise<NoteEntity> {
        await this.projectAccessService.getAsMember(dto.projectId, dto.requesterId);

        const task = await this.taskRepository.getById(dto.taskId);
        if (task.projectId !== dto.projectId) {
            throw CustomError.notFound('Tarea no encontrada');
        }

        const note = await this.noteRepository.getById(dto.id);
        if (note.taskId !== dto.taskId || note.projectId !== dto.projectId) {
            throw CustomError.notFound('Nota no encontrada');
        }

        if (note.author.id !== dto.requesterId) {
            throw CustomError.forbidden('Solo el autor puede actualizar esta nota');
        }

        return this.noteRepository.update(dto);
    }
}
