import { DeleteNoteDto } from '../../dtos/note';
import { NoteEntity } from '../../entities/note';
import { CustomError } from '../../errors/custom.error';
import { NoteRepository, TaskRepository } from '../../repositories';
import { ProjectAccessService } from '../../services';

export interface DeleteNoteUseCase {
    execute(dto: DeleteNoteDto): Promise<NoteEntity>;
}

export class DeleteNote implements DeleteNoteUseCase {
    constructor(
        private readonly noteRepository: NoteRepository,
        private readonly taskRepository: TaskRepository,
        private readonly projectAccessService: ProjectAccessService,
    ) {}

    async execute(dto: DeleteNoteDto): Promise<NoteEntity> {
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
            throw CustomError.forbidden('Solo el autor puede eliminar esta nota');
        }

        return this.noteRepository.delete(dto.id);
    }
}
