import { NoteDatasource } from '../../domain/datasources/note.datasource.js';
import { CreateNoteDto, UpdateNoteDto } from '../../domain/dtos/note/index.js';
import { NoteEntity } from '../../domain/entities/note/index.js';
import { NoteRepository } from '../../domain/repositories/index.js';

export class NoteRepositoryImpl implements NoteRepository {
    constructor(private readonly datasource: NoteDatasource) {}

    create(dto: CreateNoteDto): Promise<NoteEntity> {
        return this.datasource.create(dto);
    }

    getByTask(taskId: string): Promise<NoteEntity[]> {
        return this.datasource.getByTask(taskId);
    }

    getById(id: string): Promise<NoteEntity> {
        return this.datasource.getById(id);
    }

    update(dto: UpdateNoteDto): Promise<NoteEntity> {
        return this.datasource.update(dto);
    }

    delete(id: string): Promise<NoteEntity> {
        return this.datasource.delete(id);
    }

    deleteByTask(taskId: string): Promise<void> {
        return this.datasource.deleteByTask(taskId);
    }

    deleteByProject(projectId: string): Promise<void> {
        return this.datasource.deleteByProject(projectId);
    }
}
