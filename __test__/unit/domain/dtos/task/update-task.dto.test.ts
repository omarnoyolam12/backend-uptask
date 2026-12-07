import { UpdateTaskDto } from '../../../../../src/domain/dtos/task/update-task.dto';

describe('UpdateTaskDto', () => {
    it('should create dto with trimmed values', () => {
        const [error, dto] = UpdateTaskDto.create({
            id: ' task-1 ',
            projectId: ' proj-1 ',
            requesterId: ' req-1 ',
            values: {
                name: ' Nuevo Nombre ',
                description: ' Nueva descripción ',
            },
        });

        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(UpdateTaskDto);
        expect(dto).toEqual({
            id: 'task-1',
            projectId: 'proj-1',
            requesterId: 'req-1',
            values: {
                name: 'Nuevo Nombre',
                description: 'Nueva descripción',
            },
        });
    });

    it('should allow updating only description', () => {
        const [error, dto] = UpdateTaskDto.create({
            id: 'task-1',
            projectId: 'proj-1',
            requesterId: 'req-1',
            values: { description: 'Solo descripción' },
        });

        expect(error).toBeUndefined();
        expect(dto?.values).toEqual({ description: 'Solo descripción' });
    });

    it('should fail when no update fields are provided', () => {
        const [error, dto] = UpdateTaskDto.create({
            id: 'task-1',
            projectId: 'proj-1',
            requesterId: 'req-1',
            values: {},
        });

        expect(error).toBe('Debes enviar al menos un campo para actualizar');
        expect(dto).toBeUndefined();
    });

    it.each([
        [
            'missing id',
            { projectId: 'p1', requesterId: 'r1', values: { name: 'A' } },
            'El ID de la tarea es requerido',
        ],
        [
            'missing projectId',
            { id: 't1', requesterId: 'r1', values: { name: 'A' } },
            'El ID del proyecto es requerido',
        ],
        [
            'missing requesterId',
            { id: 't1', projectId: 'p1', values: { name: 'A' } },
            'El ID del usuario es requerido',
        ],
        [
            'empty name',
            { id: 't1', projectId: 'p1', requesterId: 'r1', values: { name: '  ' } },
            'El nombre de la tarea no puede estar vacío',
        ],
        [
            'non-string description',
            { id: 't1', projectId: 'p1', requesterId: 'r1', values: { description: 123 } },
            'La descripción debe ser un texto válido',
        ],
    ])('should fail for %s', (_label, input, expectedError) => {
        const [error, dto] = UpdateTaskDto.create(input);
        expect(error).toBe(expectedError);
        expect(dto).toBeUndefined();
    });
});
