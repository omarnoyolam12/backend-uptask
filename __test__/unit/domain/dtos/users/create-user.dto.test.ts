import { CreateUserDto } from '../../../../../src/domain/dtos/users/create-user.dto';

describe('CreateUserDto', () => {
    const validInput = {
        name: '  Omar Noyola  ',
        username: '  OMAR_DEV  ',
        password: 'Password1!',
        email: '  OMAR@Example.com  ',
    };

    it('should create dto with normalized fields', () => {
        const [error, dto] = CreateUserDto.create(validInput);
        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(CreateUserDto);
        expect(dto).toEqual({
            name: 'Omar Noyola',
            username: 'omar_dev',
            password: 'Password1!',
            email: 'omar@example.com',
        });
    });

    it.each([
        ['short name', { ...validInput, name: 'A' }, 'El nombre debe tener al menos 2 caracteres'],
        [
            'long name',
            { ...validInput, name: 'A'.repeat(81) },
            'El nombre no puede exceder los 80 caracteres',
        ],
        [
            'short username',
            { ...validInput, username: 'ab' },
            'El nombre de usuario debe tener al menos 3 caracteres',
        ],
        [
            'long username',
            { ...validInput, username: 'a'.repeat(31) },
            'El nombre de usuario no puede exceder los 30 caracteres',
        ],
        [
            'invalid username',
            { ...validInput, username: 'omar-dev' },
            'El nombre de usuario solo puede contener letras, números y guiones bajos',
        ],
        [
            'short password',
            { ...validInput, password: 'Aa1!' },
            'La contraseña debe tener al menos 8 caracteres',
        ],
        [
            'no uppercase',
            { ...validInput, password: 'password1!' },
            'La contraseña debe contener al menos una letra mayúscula',
        ],
        [
            'no lowercase',
            { ...validInput, password: 'PASSWORD1!' },
            'La contraseña debe contener al menos una letra minúscula',
        ],
        [
            'no number',
            { ...validInput, password: 'Password!' },
            'La contraseña debe contener al menos un número',
        ],
        [
            'no special char',
            { ...validInput, password: 'Password1' },
            'La contraseña debe contener al menos un carácter especial',
        ],
        [
            'invalid email',
            { ...validInput, email: 'invalid' },
            'El email no tiene un formato válido',
        ],
    ])('should fail for %s', (_label, input, expectedError) => {
        const [error, dto] = CreateUserDto.create(input);
        expect(error).toBe(expectedError);
        expect(dto).toBeUndefined();
    });
});
