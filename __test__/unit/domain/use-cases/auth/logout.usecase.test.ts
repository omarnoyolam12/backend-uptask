import { Logout } from '../../../../../src/domain/use-cases/auth/logout.usecase';
import { LogoutDto } from '../../../../../src/domain/dtos/auth/logout.dto';
import {
    createMockRefreshTokenGenerator,
    createMockRefreshTokenRepository,
} from '../../../../helpers/mocks';

describe('Logout UseCase', () => {
    it('should hash the refresh token and delete it from repository', async () => {
        const refreshRepo = createMockRefreshTokenRepository();
        const generator = createMockRefreshTokenGenerator();
        generator.hash.mockReturnValue('hashed-token');
        const [, dto] = LogoutDto.create({ refreshToken: 'raw-token' });

        await new Logout(refreshRepo, generator).execute(dto!);

        expect(generator.hash).toHaveBeenCalledWith('raw-token');
        expect(refreshRepo.deleteByHash).toHaveBeenCalledWith('hashed-token');
    });
});
