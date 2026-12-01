import { DeleteProjectDto } from '../../../../../src/domain/dtos/project/delete-project.dto';

describe('DeleteProjectDto', () => {
    it('should create dto with valid props', () => {
        const [error, dto] = DeleteProjectDto.create({
            id: ' proj-1 ',
            requesterId: ' req-1 ',
            password: 'Secret123!',
        });

        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(DeleteProjectDto);
        expect(dto).toEqual({
            id: 'proj-1',
            requesterId: 'req-1',
            password: 'Secret123!',
        });
    });

    it.each([
        ['missing id', { requesterId: 'r1', password: 'p' }, 'El ID del proyecto es requerido'],
        ['missing requesterId', { id: 'p1', password: 'p' }, 'El ID del usuario es requerido'],
        ['missing password', { id: 'p1', requesterId: 'r1' }, 'La contraseña es requerida'],
        [
            'empty password',
            { id: 'p1', requesterId: 'r1', password: '' },
            'La contraseña es requerida',
        ],
    ])('should fail for %s', (_label, input, expectedError) => {
        const [error, dto] = DeleteProjectDto.create(input);
        expect(error).toBe(expectedError);
        expect(dto).toBeUndefined();
    });
});
