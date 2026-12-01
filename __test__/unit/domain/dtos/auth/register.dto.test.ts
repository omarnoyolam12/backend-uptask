import { RegisterDto } from '../../../../../src/domain/dtos/auth/register.dto';

describe('RegisterDto', () => {
    const validInput = {
        name: '  Omar Noyola  ',
        username: '  OMAR_123  ',
        email: '  Omar@Example.com  ',
        password: 'Password123!',
    };

    it('should create dto and normalize fields', () => {
        const [error, dto] = RegisterDto.create(validInput);
        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(RegisterDto);
        expect(dto).toEqual({
            name: 'Omar Noyola',
            username: 'omar_123',
            email: 'omar@example.com',
            password: 'Password123!',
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
            { ...validInput, username: 'a'.repeat(21) },
            'El nombre de usuario no puede exceder los 20 caracteres',
        ],
        [
            'invalid username chars',
            { ...validInput, username: 'omar-dev' },
            'El nombre de usuario solo puede contener letras, números y guiones bajos',
        ],
        [
            'invalid email',
            { ...validInput, email: 'invalid' },
            'El email no tiene un formato válido',
        ],
        [
            'short password',
            { ...validInput, password: '1234567' },
            'La contraseña debe tener al menos 8 caracteres',
        ],
    ])('should return validation error for %s', (_label, input, expectedMessage) => {
        const [error, dto] = RegisterDto.create(input);
        expect(error).toBe(expectedMessage);
        expect(dto).toBeUndefined();
    });
});
