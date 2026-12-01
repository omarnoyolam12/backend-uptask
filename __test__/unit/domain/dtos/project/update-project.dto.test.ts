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
    ])('should fail for %s', (_label, input, expectedError) => {
        const [error, dto] = UpdateProjectDto.create(input);
        expect(error).toBe(expectedError);
        expect(dto).toBeUndefined();
    });
});
