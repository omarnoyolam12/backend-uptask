import { ChangePasswordDto } from '../../../../../src/domain/dtos/users/change-password.dto';

describe('ChangePasswordDto', () => {
    const validInput = {
        id: ' user-1 ',
        currentPassword: 'OldPassword1!',
        newPassword: 'NewPassword1!',
    };

    it('should create dto when password rules are satisfied', () => {
        const [error, dto] = ChangePasswordDto.create(validInput);
        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(ChangePasswordDto);
        expect(dto).toEqual({
            id: 'user-1',
            currentPassword: 'OldPassword1!',
            newPassword: 'NewPassword1!',
        });
    });

    it.each([
        ['missing id', { ...validInput, id: '' }, 'El ID es requerido'],
        [
            'empty currentPassword',
            { ...validInput, currentPassword: '' },
            'La contraseña actual es requerida',
        ],
        [
            'short newPassword',
            { ...validInput, newPassword: 'Ab1!' },
            'La nueva contraseña debe tener al menos 8 caracteres',
        ],
        [
            'no uppercase',
            { ...validInput, newPassword: 'newpassword1!' },
            'La nueva contraseña debe contener al menos una letra mayúscula',
        ],
        [
            'no lowercase',
            { ...validInput, newPassword: 'NEWPASSWORD1!' },
            'La nueva contraseña debe contener al menos una letra minúscula',
        ],
        [
            'no digit',
            { ...validInput, newPassword: 'NewPassword!' },
            'La nueva contraseña debe contener al menos un número',
        ],
        [
            'no special char',
            { ...validInput, newPassword: 'NewPassword1' },
            'La nueva contraseña debe contener al menos un carácter especial',
        ],
        [
            'same password',
            { ...validInput, newPassword: validInput.currentPassword },
            'La nueva contraseña debe ser diferente a la actual',
        ],
    ])('should fail for %s', (_label, input, expectedError) => {
        const [error, dto] = ChangePasswordDto.create(input);
        expect(error).toBe(expectedError);
        expect(dto).toBeUndefined();
    });
});
