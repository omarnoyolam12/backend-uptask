import { Types } from 'mongoose';
import { NoteEntity } from '../../../../../src/domain/entities/note';
import { UserSummaryEntity } from '../../../../../src/domain/entities/users';
import { CustomError } from '../../../../../src/domain/errors/custom.error';

describe('NoteEntity', () => {
    const createdAt = new Date('2026-01-01T00:00:00.000Z');
    const updatedAt = new Date('2026-01-02T00:00:00.000Z');
    const author = new UserSummaryEntity({
        id: 'user-1',
        name: 'Omar',
        username: 'omar_dev',
        avatarUrl: 'https://example.com/avatar.png',
    });

    it('should create entity from plain object with string IDs and UserSummaryEntity author', () => {
        const entity = NoteEntity.fromObject({
            id: 'note-1',
            content: 'Revisar endpoints',
            taskId: 'task-1',
            projectId: 'proj-1',
            author,
            createdAt,
            updatedAt,
        });

        expect(entity).toBeInstanceOf(NoteEntity);
        expect(entity).toEqual({
            id: 'note-1',
            content: 'Revisar endpoints',
            taskId: 'task-1',
            projectId: 'proj-1',
            author,
            createdAt,
            updatedAt,
        });
    });

    it('should extract IDs from ObjectId/populated objects and map plain author object', () => {
        const _id = new Types.ObjectId();
        const taskObjId = new Types.ObjectId();
        const projectObjId = new Types.ObjectId();
        const authorObjId = new Types.ObjectId();

        const entity = NoteEntity.fromObject({
            _id,
            content: 'Nota con populate',
            task: taskObjId,
            project: { _id: projectObjId },
            author: {
                _id: authorObjId,
                name: 'Collab',
                username: 'collab1',
            },
            createdAt: createdAt.toISOString(),
            updatedAt: updatedAt.toISOString(),
        });

        expect(entity.id).toBe(_id.toString());
        expect(entity.taskId).toBe(taskObjId.toString());
        expect(entity.projectId).toBe(projectObjId.toString());
        expect(entity.author).toBeInstanceOf(UserSummaryEntity);
        expect(entity.author.id).toBe(authorObjId.toString());
        expect(entity.createdAt).toEqual(createdAt);
        expect(entity.updatedAt).toEqual(updatedAt);
    });

    it.each([
        [
            'missing id',
            { content: 'C', taskId: 't', projectId: 'p', author, createdAt, updatedAt },
            'El id es requerido',
        ],
        [
            'missing content',
            { id: 'n', taskId: 't', projectId: 'p', author, createdAt, updatedAt },
            'El contenido de la nota es requerido',
        ],
        [
            'non-string content',
            { id: 'n', content: 123, taskId: 't', projectId: 'p', author, createdAt, updatedAt },
            'El contenido de la nota es requerido',
        ],
        [
            'missing task',
            { id: 'n', content: 'C', projectId: 'p', author, createdAt, updatedAt },
            'El id de la tarea es requerido',
        ],
        [
            'missing project',
            { id: 'n', content: 'C', taskId: 't', author, createdAt, updatedAt },
            'El id del proyecto es requerido',
        ],
        [
            'missing author',
            { id: 'n', content: 'C', taskId: 't', projectId: 'p', createdAt, updatedAt },
            'El autor de la nota es requerido',
        ],
        [
            'non-object author',
            {
                id: 'n',
                content: 'C',
                taskId: 't',
                projectId: 'p',
                author: 'u1',
                createdAt,
                updatedAt,
            },
            'El autor de la nota es requerido',
        ],
        [
            'missing createdAt',
            { id: 'n', content: 'C', taskId: 't', projectId: 'p', author, updatedAt },
            'La fecha de creación es requerida',
        ],
        [
            'missing updatedAt',
            { id: 'n', content: 'C', taskId: 't', projectId: 'p', author, createdAt },
            'La fecha de actualización es requerida',
        ],
    ])('should throw CustomError.internalServer when %s', (_label, input, expectedMessage) => {
        try {
            NoteEntity.fromObject(input);
            throw new Error('Expected error to be thrown');
        } catch (error) {
            expect(error).toBeInstanceOf(CustomError);
            expect((error as CustomError).statusCode).toBe(500);
            expect((error as CustomError).message).toBe(expectedMessage);
        }
    });
});
