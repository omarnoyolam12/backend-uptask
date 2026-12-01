import { ConfirmAccountDto } from '../../../../../src/domain/dtos/auth/confirm-account.dto';

describe('ConfirmAccountDto', () => {
    it('should create dto with trimmed, lowercased email and trimmed 6-digit code', () => {
        const [error, dto] = ConfirmAccountDto.create({
            email: '  OMAR@Example.COM  ',
            code: ' 123456 ',
        });

        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(ConfirmAccountDto);
        expect(dto).toEqual({
            email: 'omar@example.com',
            code: '123456',
        });
    });

    it('should return error for invalid email', () => {
        const [error, dto] = ConfirmAccountDto.create({
            email: 'not-an-email',
            code: '123456',
        });

        expect(error).toBe('El email no tiene un formato válido');
        expect(dto).toBeUndefined();
    });

    it('should return error when code is missing or not 6 digits', () => {
        expect(ConfirmAccountDto.create({ email: 'a@b.com' })).toEqual([
            'El código es requerido',
            undefined,
        ]);
        expect(ConfirmAccountDto.create({ email: 'a@b.com', code: '12345' })).toEqual([
            'El código debe tener exactamente 6 dígitos',
            undefined,
        ]);
        expect(ConfirmAccountDto.create({ email: 'a@b.com', code: '12ab56' })).toEqual([
            'El código debe tener exactamente 6 dígitos',
            undefined,
        ]);
    });
});
