import { ForgotPasswordDto } from '../../../../../src/domain/dtos/auth/forgot-password.dto';

describe('ForgotPasswordDto', () => {
    it('should create dto with trimmed and lowercased email', () => {
        const [error, dto] = ForgotPasswordDto.create({ email: '  USER@MAIL.COM  ' });
        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(ForgotPasswordDto);
        expect(dto).toEqual({ email: 'user@mail.com' });
    });

    it('should fail for invalid email', () => {
        const [error, dto] = ForgotPasswordDto.create({ email: 'bad-email' });
        expect(error).toBe('El email no tiene un formato válido');
        expect(dto).toBeUndefined();
    });
});
