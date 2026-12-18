import { ResetPasswordDto } from '../../../../../src/domain/dtos/auth/reset-password.dto';

describe('ResetPasswordDto', () => {
    const validProps = {
        email: '  USER@MAIL.COM  ',
        code: ' 123456 ',
        newPassword: 'Password1!',
    };

    it('should create dto with valid props and normalized email/code', () => {
        const [error, dto] = ResetPasswordDto.create(validProps);

        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(ResetPasswordDto);
        expect(dto).toEqual({
            email: 'user@mail.com',
            code: '123456',
            newPassword: 'Password1!',
        });
    });

    it.each([
        [
            'invalid email',
            { ...validProps, email: 'not-an-email' },
            'El email no tiene un formato válido',
        ],
        [
            'code not 6 digits',
            { ...validProps, code: '12345' },
            'El código debe tener exactamente 6 dígitos',
        ],
        [
            'code with letters',
            { ...validProps, code: '12ab56' },
            'El código debe tener exactamente 6 dígitos',
        ],
        [
            'newPassword too short',
            { ...validProps, newPassword: 'Pass1!' },
            'La nueva contraseña debe tener al menos 8 caracteres',
        ],
        [
            'newPassword without uppercase',
            { ...validProps, newPassword: 'password1!' },
            'La nueva contraseña debe contener al menos una letra mayúscula',
        ],
        [
            'newPassword without lowercase',
            { ...validProps, newPassword: 'PASSWORD1!' },
            'La nueva contraseña debe contener al menos una letra minúscula',
        ],
        [
            'newPassword without number',
            { ...validProps, newPassword: 'Password!' },
            'La nueva contraseña debe contener al menos un número',
        ],
        [
            'newPassword without special char',
            { ...validProps, newPassword: 'Password1' },
            'La nueva contraseña debe contener al menos un carácter especial',
        ],
    ])('should fail when %s', (_label, props, expectedError) => {
        const [error, dto] = ResetPasswordDto.create(props);

        expect(error).toBe(expectedError);
        expect(dto).toBeUndefined();
    });
});
