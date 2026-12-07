import { Types } from 'mongoose';
import { TaskEntity, TaskStatus } from '../../../../../src/domain/entities/task';
import { CustomError } from '../../../../../src/domain/errors/custom.error';

describe('TaskEntity', () => {
    const createdAt = new Date('2026-01-01T00:00:00.000Z');
    const updatedAt = new Date('2026-01-02T00:00:00.000Z');

    it('should create entity from plain object with string IDs', () => {
        const entity = TaskEntity.fromObject({
            id: 'task-1',
            name: 'Diseñar API',
            description: 'Definir endpoints',
            status: TaskStatus.IN_PROGRESS,
            projectId: 'proj-1',
            createdAt,
            updatedAt,
        });

        expect(entity).toBeInstanceOf(TaskEntity);
        expect(entity).toEqual({
            id: 'task-1',
            name: 'Diseñar API',
            description: 'Definir endpoints',
            status: TaskStatus.IN_PROGRESS,
            projectId: 'proj-1',
            createdAt,
            updatedAt,
        });
    });

    it('should extract IDs from ObjectId and populated project objects', () => {
        const _id = new Types.ObjectId();
        const projectObjId = new Types.ObjectId();

        const fromObjectId = TaskEntity.fromObject({
            _id,
            name: 'Tarea 1',
            status: TaskStatus.PENDING,
            project: projectObjId,
            createdAt: createdAt.toISOString(),
            updatedAt: updatedAt.toISOString(),
        });

        expect(fromObjectId.id).toBe(_id.toString());
        expect(fromObjectId.projectId).toBe(projectObjId.toString());
        expect(fromObjectId.description).toBeUndefined();
        expect(fromObjectId.createdAt).toEqual(createdAt);
        expect(fromObjectId.updatedAt).toEqual(updatedAt);

        const fromPopulated = TaskEntity.fromObject({
            id: 'task-2',
            name: 'Tarea 2',
            status: TaskStatus.COMPLETED,
            project: { _id: 'proj-populated' },
            createdAt,
            updatedAt,
        });
        expect(fromPopulated.projectId).toBe('proj-populated');
    });

    it.each([
        [
            'missing id',
            { name: 'T', status: TaskStatus.PENDING, project: 'p', createdAt, updatedAt },
            'El id es requerido',
        ],
        [
            'missing name',
            { id: 't', status: TaskStatus.PENDING, project: 'p', createdAt, updatedAt },
            'El nombre de la tarea es requerido',
        ],
        [
            'missing status',
            { id: 't', name: 'T', project: 'p', createdAt, updatedAt },
            'El estado de la tarea no es válido',
        ],
        [
            'invalid status',
            { id: 't', name: 'T', status: 'invalid', project: 'p', createdAt, updatedAt },
            'El estado de la tarea no es válido',
        ],
        [
            'missing project',
            { id: 't', name: 'T', status: TaskStatus.PENDING, createdAt, updatedAt },
            'El id del proyecto es requerido',
        ],
        [
            'missing createdAt',
            { id: 't', name: 'T', status: TaskStatus.PENDING, project: 'p', updatedAt },
            'La fecha de creación es requerida',
        ],
        [
            'missing updatedAt',
            { id: 't', name: 'T', status: TaskStatus.PENDING, project: 'p', createdAt },
            'La fecha de actualización es requerida',
        ],
    ])('should throw CustomError.internalServer when %s', (_label, input, expectedMessage) => {
        try {
            TaskEntity.fromObject(input);
            throw new Error('Expected error to be thrown');
        } catch (error) {
            expect(error).toBeInstanceOf(CustomError);
            expect((error as CustomError).statusCode).toBe(500);
            expect((error as CustomError).message).toBe(expectedMessage);
        }
    });
});
