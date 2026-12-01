import { LogoutDto } from '../../../../../src/domain/dtos/auth/logout.dto';

describe('LogoutDto', () => {
    it('should create dto with trimmed refreshToken', () => {
        const [error, dto] = LogoutDto.create({ refreshToken: '  token-value  ' });
        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(LogoutDto);
        expect(dto).toEqual({ refreshToken: 'token-value' });
    });

    it('should fail when refreshToken is missing or blank', () => {
        expect(LogoutDto.create({})).toEqual(['El refresh token es requerido', undefined]);
        expect(LogoutDto.create({ refreshToken: '   ' })).toEqual([
            'El refresh token es requerido',
            undefined,
        ]);
    });
});
