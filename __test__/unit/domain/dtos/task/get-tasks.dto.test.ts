import { GetTasksDto } from '../../../../../src/domain/dtos/task/get-tasks.dto';
import { TaskStatus } from '../../../../../src/domain/entities/task';

describe('GetTasksDto', () => {
    it('should create dto without status', () => {
        const [error, dto] = GetTasksDto.create({
            projectId: ' proj-1 ',
            requesterId: ' req-1 ',
        });

        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(GetTasksDto);
        expect(dto).toEqual({
            projectId: 'proj-1',
            requesterId: 'req-1',
            status: undefined,
        });
    });

    it.each(Object.values(TaskStatus))('should create dto with valid status %s', (status) => {
        const [error, dto] = GetTasksDto.create({
            projectId: 'proj-1',
            requesterId: 'req-1',
            status,
        });

        expect(error).toBeUndefined();
        expect(dto?.status).toBe(status);
    });

    it.each([
        ['missing projectId', { requesterId: 'r1' }, 'El ID del proyecto es requerido'],
        ['missing requesterId', { projectId: 'p1' }, 'El ID del usuario es requerido'],
        [
            'invalid status',
            { projectId: 'p1', requesterId: 'r1', status: 'done' },
            'El estado de la tarea no es válido',
        ],
    ])('should fail for %s', (_label, input, expectedError) => {
        const [error, dto] = GetTasksDto.create(input);
        expect(error).toBe(expectedError);
        expect(dto).toBeUndefined();
    });
});
