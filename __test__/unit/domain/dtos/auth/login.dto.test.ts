import { LoginDto } from '../../../../../src/domain/dtos/auth/login.dto';

describe('LoginDto', () => {
    it('should create dto with trimmed, lowercased email and password', () => {
        const [error, dto] = LoginDto.create({
            email: '  User@Example.COM  ',
            password: 'Secret123!',
        });

        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(LoginDto);
        expect(dto).toEqual({
            email: 'user@example.com',
            password: 'Secret123!',
        });
    });

    it('should fail on invalid email or empty password', () => {
        expect(LoginDto.create({ email: 'bad', password: '123' })).toEqual([
            'El email no tiene un formato válido',
            undefined,
        ]);
        expect(LoginDto.create({ email: 'a@b.com', password: '' })).toEqual([
            'La contraseña es requerida',
            undefined,
        ]);
        expect(LoginDto.create({ email: 'a@b.com' })).toEqual([
            'La contraseña es requerida',
            undefined,
        ]);
    });
});
