import { CreateNoteDto, UpdateNoteDto } from '../dtos/note/index.js';
import { NoteEntity } from '../entities/note/index.js';

export abstract class NoteDatasource {
    abstract create(dto: CreateNoteDto): Promise<NoteEntity>;
    abstract getByTask(taskId: string): Promise<NoteEntity[]>;
    abstract getById(id: string): Promise<NoteEntity>;
    abstract update(dto: UpdateNoteDto): Promise<NoteEntity>;
    abstract delete(id: string): Promise<NoteEntity>;
    abstract deleteByTask(taskId: string): Promise<void>;
    abstract deleteByProject(projectId: string): Promise<void>;
}
