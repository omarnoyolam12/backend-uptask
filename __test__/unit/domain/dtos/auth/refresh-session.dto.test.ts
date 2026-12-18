import { RefreshSessionDto } from '../../../../../src/domain/dtos/auth/refresh-session.dto';

describe('RefreshSessionDto', () => {
    it('should create dto with trimmed refreshToken', () => {
        const [error, dto] = RefreshSessionDto.create({ refreshToken: '  refresh-123  ' });
        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(RefreshSessionDto);
        expect(dto).toEqual({ refreshToken: 'refresh-123' });
    });

    it('should fail when refreshToken is missing or empty', () => {
        expect(RefreshSessionDto.create({})).toEqual(['El refresh token es requerido', undefined]);
        expect(RefreshSessionDto.create({ refreshToken: '' })).toEqual([
            'El refresh token es requerido',
            undefined,
        ]);
    });
});
