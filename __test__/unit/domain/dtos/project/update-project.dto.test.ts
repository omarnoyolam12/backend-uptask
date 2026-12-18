import { UpdateProjectDto } from '../../../../../src/domain/dtos/project/update-project.dto';

describe('UpdateProjectDto', () => {
    it('should create dto with trimmed values', () => {
        const [error, dto] = UpdateProjectDto.create({
            id: ' proj-1 ',
            requesterId: ' req-1 ',
            values: {
                name: ' Nuevo Nombre ',
                client: ' Nuevo Cliente ',
                description: ' Nueva descripción ',
            },
        });

        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(UpdateProjectDto);
        expect(dto).toEqual({
            id: 'proj-1',
            requesterId: 'req-1',
            values: {
                name: 'Nuevo Nombre',
                client: 'Nuevo Cliente',
                description: 'Nueva descripción',
            },
        });
    });

    it('should allow updating only deadline from Date or ISO string', () => {
        const deadline = new Date('2026-12-31T00:00:00.000Z');

        const [errDate, dtoDate] = UpdateProjectDto.create({
            id: 'proj-1',
            requesterId: 'req-1',
            values: { deadline },
        });
        expect(errDate).toBeUndefined();
        expect(dtoDate?.values).toEqual({ deadline });

        const [errStr, dtoStr] = UpdateProjectDto.create({
            id: 'proj-1',
            requesterId: 'req-1',
            values: { deadline: deadline.toISOString() },
        });
        expect(errStr).toBeUndefined();
        expect(dtoStr?.values).toEqual({ deadline });
    });

    it('should fail when no update fields are provided', () => {
        const [error, dto] = UpdateProjectDto.create({
            id: 'proj-1',
            requesterId: 'req-1',
            values: {},
        });

        expect(error).toBe('Debes enviar al menos un campo para actualizar');
        expect(dto).toBeUndefined();
    });

    it.each([
        [
            'missing id',
            { requesterId: 'r1', values: { name: 'A' } },
            'El ID del proyecto es requerido',
        ],
        [
            'missing requesterId',
            { id: 'p1', values: { name: 'A' } },
            'El ID del usuario es requerido',
        ],
        [
            'empty name',
            { id: 'p1', requesterId: 'r1', values: { name: '  ' } },
            'El nombre del proyecto no puede estar vacío',
        ],
        [
            'empty client',
            { id: 'p1', requesterId: 'r1', values: { client: '' } },
            'El cliente no puede estar vacío',
        ],
        [
            'invalid deadline',
            { id: 'p1', requesterId: 'r1', values: { deadline: 'invalid-date' } },
            'La fecha límite debe ser una fecha válida',
        ],
    ])('should fail for %s', (_label, input, expectedError) => {
        const [error, dto] = UpdateProjectDto.create(input);
        expect(error).toBe(expectedError);
        expect(dto).toBeUndefined();
    });
});
