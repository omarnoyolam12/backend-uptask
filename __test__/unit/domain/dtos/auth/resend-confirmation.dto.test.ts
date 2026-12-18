import { ResendConfirmationDto } from '../../../../../src/domain/dtos/auth/resend-confirmation.dto';

describe('ResendConfirmationDto', () => {
    it('should create dto with trimmed and lowercased email', () => {
        const [error, dto] = ResendConfirmationDto.create({ email: '  USER@MAIL.COM  ' });
        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(ResendConfirmationDto);
        expect(dto).toEqual({ email: 'user@mail.com' });
    });

    it('should fail for invalid email', () => {
        const [error, dto] = ResendConfirmationDto.create({ email: 'bad-email' });
        expect(error).toBe('El email no tiene un formato válido');
        expect(dto).toBeUndefined();
    });
});
