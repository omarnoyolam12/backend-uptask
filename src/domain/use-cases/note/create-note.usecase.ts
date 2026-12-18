import { CreateNoteDto } from '../../dtos/note/index.js';
import { NoteEntity } from '../../entities/note/index.js';
import { CustomError } from '../../errors/custom.error.js';
import { NoteRepository, TaskRepository } from '../../repositories/index.js';
import { ProjectAccessService } from '../../services/index.js';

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
