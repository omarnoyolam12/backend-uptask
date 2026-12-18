import { isValidObjectId } from 'mongoose';
import { NoteModel } from '../../../data/mongo/models/note.model.js';
import { NoteDatasource } from '../../../domain/datasources/note.datasource.js';
import { CreateNoteDto, UpdateNoteDto } from '../../../domain/dtos/note/index.js';
import { NoteEntity } from '../../../domain/entities/note/index.js';
import { CustomError } from '../../../domain/errors/custom.error.js';

const AUTHOR_SELECT = 'name username avatarUrl';

export class NoteMongoDatasourceImpl implements NoteDatasource {
    async create(dto: CreateNoteDto): Promise<NoteEntity> {
        if (!isValidObjectId(dto.projectId)) {
            throw CustomError.badRequest('ID de proyecto no válido');
        }
        if (!isValidObjectId(dto.taskId)) {
            throw CustomError.badRequest('ID de tarea no válido');
        }
        if (!isValidObjectId(dto.requesterId)) {
            throw CustomError.badRequest('ID de usuario no válido');
        }

        const note = await NoteModel.create({
            content: dto.content,
            task: dto.taskId,
            project: dto.projectId,
            author: dto.requesterId,
        });

        await note.populate('author', AUTHOR_SELECT);

        return NoteEntity.fromObject(note.toObject());
    }

    async getByTask(taskId: string): Promise<NoteEntity[]> {
        if (!isValidObjectId(taskId)) {
            throw CustomError.badRequest('ID de tarea no válido');
        }

        const notes = await NoteModel.find({ task: taskId })
            .sort({ createdAt: 1 })
            .populate('author', AUTHOR_SELECT)
            .lean();

        return notes.map((note) => NoteEntity.fromObject(note));
    }

    async getById(id: string): Promise<NoteEntity> {
        if (!isValidObjectId(id)) {
            throw CustomError.badRequest('ID de nota no válido');
        }

        const note = await NoteModel.findById(id).populate('author', AUTHOR_SELECT).lean();
        if (!note) {
            throw CustomError.notFound('Nota no encontrada');
        }

        return NoteEntity.fromObject(note);
    }

    async update(dto: UpdateNoteDto): Promise<NoteEntity> {
        if (!isValidObjectId(dto.id)) {
            throw CustomError.badRequest('ID de nota no válido');
        }
        if (!isValidObjectId(dto.taskId)) {
            throw CustomError.badRequest('ID de tarea no válido');
        }
        if (!isValidObjectId(dto.projectId)) {
            throw CustomError.badRequest('ID de proyecto no válido');
        }

        const updatedNote = await NoteModel.findOneAndUpdate(
            { _id: dto.id, task: dto.taskId, project: dto.projectId },
            { $set: { content: dto.content } },
            { returnDocument: 'after', runValidators: true },
        )
            .populate('author', AUTHOR_SELECT)
            .lean();

        if (!updatedNote) {
            throw CustomError.notFound('Nota no encontrada');
        }

        return NoteEntity.fromObject(updatedNote);
    }

    async delete(id: string): Promise<NoteEntity> {
        if (!isValidObjectId(id)) {
            throw CustomError.badRequest('ID de nota no válido');
        }

        const deletedNote = await NoteModel.findByIdAndDelete(id)
            .populate('author', AUTHOR_SELECT)
            .lean();

        if (!deletedNote) {
            throw CustomError.notFound('Nota no encontrada');
        }

        return NoteEntity.fromObject(deletedNote);
    }

    async deleteByTask(taskId: string): Promise<void> {
        if (!isValidObjectId(taskId)) {
            throw CustomError.badRequest('ID de tarea no válido');
        }

        await NoteModel.deleteMany({ task: taskId });
    }

    async deleteByProject(projectId: string): Promise<void> {
        if (!isValidObjectId(projectId)) {
            throw CustomError.badRequest('ID de proyecto no válido');
        }

        await NoteModel.deleteMany({ project: projectId });
    }
}
