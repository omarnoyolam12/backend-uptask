import mongoose from 'mongoose';
import {
    clearTestMongo,
    connectTestMongo,
    disconnectTestMongo,
} from '../../../../helpers/mongo-memory';
import { UserModel } from '../../../../../src/data/mongo/models/user.model';
import { NoteMongoDatasourceImpl } from '../../../../../src/infrastructure/datasource/mongo/note.datasource.impl';
import { CreateNoteDto, UpdateNoteDto } from '../../../../../src/domain/dtos/note';
import { NoteEntity } from '../../../../../src/domain/entities/note';
import { UserSummaryEntity } from '../../../../../src/domain/entities/users';

describe('NoteMongoDatasourceImpl Integration', () => {
    const datasource = new NoteMongoDatasourceImpl();

    beforeAll(async () => {
        await connectTestMongo();
    });

    afterEach(async () => {
        await clearTestMongo();
    });

    afterAll(async () => {
        await disconnectTestMongo();
    });

    const createAuthor = async (username: string, email: string) => {
        return UserModel.create({
            name: 'Author User',
            username,
            email,
            password: 'hashed-password',
            isConfirmed: true,
            avatarUrl: 'https://example.com/avatar.png',
        });
    };

    it('should create with populated author, getByTask in chronological order, and getById', async () => {
        const author = await createAuthor('author1', 'author1@example.com');
        const projectId = new mongoose.Types.ObjectId().toString();
        const taskId = new mongoose.Types.ObjectId().toString();
        const otherTaskId = new mongoose.Types.ObjectId().toString();

        const [, dto1] = CreateNoteDto.create({
            projectId,
            taskId,
            requesterId: author._id.toString(),
            content: 'Primera nota',
        });
        const [, dto2] = CreateNoteDto.create({
            projectId,
            taskId,
            requesterId: author._id.toString(),
            content: 'Segunda nota',
        });
        const [, dtoOther] = CreateNoteDto.create({
            projectId,
            taskId: otherTaskId,
            requesterId: author._id.toString(),
            content: 'Otra tarea',
        });

        const note1 = await datasource.create(dto1!);
        await new Promise((resolve) => setTimeout(resolve, 10));
        const note2 = await datasource.create(dto2!);
        await datasource.create(dtoOther!);

        expect(note1).toBeInstanceOf(NoteEntity);
        expect(note1.author).toBeInstanceOf(UserSummaryEntity);
        expect(note1.author).toEqual({
            id: author._id.toString(),
            name: 'Author User',
            username: 'author1',
            avatarUrl: 'https://example.com/avatar.png',
        });

        const taskNotes = await datasource.getByTask(taskId);
        expect(taskNotes).toHaveLength(2);
        expect(taskNotes[0].id).toBe(note1.id);
        expect(taskNotes[1].id).toBe(note2.id);
        expect(taskNotes[0].author.id).toBe(author._id.toString());

        const fetched = await datasource.getById(note1.id);
        expect(fetched.id).toBe(note1.id);
        expect(fetched.author.username).toBe('author1');
    });

    it('should update with populated author, delete, deleteByTask, and deleteByProject', async () => {
        const author = await createAuthor('author2', 'author2@example.com');
        const projectId = new mongoose.Types.ObjectId().toString();
        const otherProjectId = new mongoose.Types.ObjectId().toString();
        const task1Id = new mongoose.Types.ObjectId().toString();
        const task2Id = new mongoose.Types.ObjectId().toString();

        const [, dto1] = CreateNoteDto.create({
            projectId,
            taskId: task1Id,
            requesterId: author._id.toString(),
            content: 'Original',
        });
        const [, dto2] = CreateNoteDto.create({
            projectId,
            taskId: task2Id,
            requesterId: author._id.toString(),
            content: 'En tarea 2',
        });

        const created = await datasource.create(dto1!);
        await datasource.create(dto2!);

        const [, wrongProjectUpdate] = UpdateNoteDto.create({
            id: created.id,
            projectId: otherProjectId,
            taskId: task1Id,
            requesterId: author._id.toString(),
            content: 'Hack',
        });
        await expect(datasource.update(wrongProjectUpdate!)).rejects.toMatchObject({
            statusCode: 404,
            message: 'Nota no encontrada',
        });

        const [, updateDto] = UpdateNoteDto.create({
            id: created.id,
            projectId,
            taskId: task1Id,
            requesterId: author._id.toString(),
            content: 'Actualizada',
        });
        const updated = await datasource.update(updateDto!);
        expect(updated.content).toBe('Actualizada');
        expect(updated.author.id).toBe(author._id.toString());

        const deleted = await datasource.delete(created.id);
        expect(deleted.id).toBe(created.id);
        expect(deleted.author.id).toBe(author._id.toString());

        await expect(datasource.getById(created.id)).rejects.toMatchObject({
            statusCode: 404,
            message: 'Nota no encontrada',
        });

        await datasource.deleteByTask(task2Id);
        expect(await datasource.getByTask(task2Id)).toHaveLength(0);

        const [, dto3] = CreateNoteDto.create({
            projectId,
            taskId: task1Id,
            requesterId: author._id.toString(),
            content: 'Para borrar por proyecto',
        });
        await datasource.create(dto3!);
        await datasource.deleteByProject(projectId);
        expect(await datasource.getByTask(task1Id)).toHaveLength(0);
    });

    it('should throw 400 on invalid ObjectIds', async () => {
        await expect(datasource.getById('bad-id')).rejects.toMatchObject({
            statusCode: 400,
            message: 'ID de nota no válido',
        });
        await expect(datasource.getByTask('bad-id')).rejects.toMatchObject({
            statusCode: 400,
            message: 'ID de tarea no válido',
        });
        await expect(datasource.deleteByProject('bad-id')).rejects.toMatchObject({
            statusCode: 400,
            message: 'ID de proyecto no válido',
        });
    });
});
