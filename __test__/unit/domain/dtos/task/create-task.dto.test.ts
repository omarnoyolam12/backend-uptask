import { CreateTaskDto } from '../../../../../src/domain/dtos/task/create-task.dto';

describe('CreateTaskDto', () => {
    it('should create dto with trimmed values and optional description', () => {
        const [error, dto] = CreateTaskDto.create({
            projectId: ' proj-1 ',
            requesterId: ' req-1 ',
            name: ' Implementar DTOs ',
            description: ' Crear validaciones con Zod ',
        });

        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(CreateTaskDto);
        expect(dto).toEqual({
            projectId: 'proj-1',
            requesterId: 'req-1',
            name: 'Implementar DTOs',
            description: 'Crear validaciones con Zod',
        });

        const [errNoDesc, dtoNoDesc] = CreateTaskDto.create({
            projectId: 'proj-1',
            requesterId: 'req-1',
            name: 'Tarea sin descripción',
        });
        expect(errNoDesc).toBeUndefined();
        expect(dtoNoDesc?.description).toBeUndefined();
    });

    it.each([
        [
            'missing projectId',
            { requesterId: 'r1', name: 'Tarea' },
            'El ID del proyecto es requerido',
        ],
        [
            'missing requesterId',
            { projectId: 'p1', name: 'Tarea' },
            'El ID del usuario es requerido',
        ],
        [
            'missing name',
            { projectId: 'p1', requesterId: 'r1' },
            'El nombre de la tarea es requerido',
        ],
        [
            'empty name',
            { projectId: 'p1', requesterId: 'r1', name: '   ' },
            'El nombre de la tarea es requerido',
        ],
        [
            'non-string description',
            { projectId: 'p1', requesterId: 'r1', name: 'Tarea', description: 123 },
            'La descripción debe ser un texto válido',
        ],
    ])('should fail for %s', (_label, input, expectedError) => {
        const [error, dto] = CreateTaskDto.create(input);
        expect(error).toBe(expectedError);
        expect(dto).toBeUndefined();
    });
});
