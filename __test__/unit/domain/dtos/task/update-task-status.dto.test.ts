import { UpdateTaskStatusDto } from '../../../../../src/domain/dtos/task/update-task-status.dto';
import { TaskStatus } from '../../../../../src/domain/entities/task';

describe('UpdateTaskStatusDto', () => {
    it.each(Object.values(TaskStatus))('should create dto for valid status %s', (status) => {
        const [error, dto] = UpdateTaskStatusDto.create({
            id: ' task-1 ',
            projectId: ' proj-1 ',
            requesterId: ' req-1 ',
            status,
        });

        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(UpdateTaskStatusDto);
        expect(dto).toEqual({
            id: 'task-1',
            projectId: 'proj-1',
            requesterId: 'req-1',
            status,
        });
    });

    it.each([
        [
            'missing id',
            { projectId: 'p1', requesterId: 'r1', status: TaskStatus.PENDING },
            'El ID de la tarea es requerido',
        ],
        [
            'missing projectId',
            { id: 't1', requesterId: 'r1', status: TaskStatus.PENDING },
            'El ID del proyecto es requerido',
        ],
        [
            'missing requesterId',
            { id: 't1', projectId: 'p1', status: TaskStatus.PENDING },
            'El ID del usuario es requerido',
        ],
        [
            'missing status',
            { id: 't1', projectId: 'p1', requesterId: 'r1' },
            'El estado de la tarea no es válido',
        ],
        [
            'invalid status',
            { id: 't1', projectId: 'p1', requesterId: 'r1', status: 'archived' },
            'El estado de la tarea no es válido',
        ],
    ])('should fail for %s', (_label, input, expectedError) => {
        const [error, dto] = UpdateTaskStatusDto.create(input);
        expect(error).toBe(expectedError);
        expect(dto).toBeUndefined();
    });
});
