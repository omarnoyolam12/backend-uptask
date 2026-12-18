import { UpdateProfileDto } from '../../../../../src/domain/dtos/users/update-profile.dto';

describe('UpdateProfileDto', () => {
    it('should create dto for updating name and username without currentPassword', () => {
        const [error, dto] = UpdateProfileDto.create({
            id: ' user-1 ',
            values: {
                name: '  Nuevo Nombre  ',
                username: '  NUEVO_USER ',
            },
        });

        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(UpdateProfileDto);
        expect(dto).toEqual({
            id: 'user-1',
            values: {
                name: 'Nuevo Nombre',
                username: 'nuevo_user',
            },
            currentPassword: undefined,
        });
    });

    it('should create dto for updating email when currentPassword is provided', () => {
        const [error, dto] = UpdateProfileDto.create({
            id: 'user-1',
            values: { email: '  NEW@MAIL.COM  ' },
            currentPassword: 'Password1!',
        });

        expect(error).toBeUndefined();
        expect(dto).toEqual({
            id: 'user-1',
            values: { email: 'new@mail.com' },
            currentPassword: 'Password1!',
        });
    });

    it('should fail when changing email without currentPassword', () => {
        const [error, dto] = UpdateProfileDto.create({
            id: 'user-1',
            values: { email: 'new@mail.com' },
        });

        expect(error).toBe('La contraseña actual es requerida para cambiar el email');
        expect(dto).toBeUndefined();
    });

    it('should fail when no update fields are sent', () => {
        const [error, dto] = UpdateProfileDto.create({
            id: 'user-1',
            values: {},
        });

        expect(error).toBe('Debes enviar al menos un campo para actualizar');
        expect(dto).toBeUndefined();
    });

    it.each([
        ['missing id', { values: { name: 'Omar' } }, 'El ID es requerido'],
        [
            'short name',
            { id: 'u1', values: { name: 'O' } },
            'El nombre debe tener al menos 2 caracteres',
        ],
        [
            'invalid username',
            { id: 'u1', values: { username: 'bad-name' } },
            'El nombre de usuario solo puede contener letras, números y guiones bajos',
        ],
        [
            'invalid email',
            { id: 'u1', values: { email: 'bad' }, currentPassword: '123' },
            'El email no tiene un formato válido',
        ],
        [
            'empty currentPassword',
            { id: 'u1', values: { email: 'a@b.com' }, currentPassword: '' },
            'La contraseña actual no puede estar vacía',
        ],
    ])('should fail for %s', (_label, input, expectedError) => {
        const [error, dto] = UpdateProfileDto.create(input);
        expect(error).toBe(expectedError);
        expect(dto).toBeUndefined();
    });
});
