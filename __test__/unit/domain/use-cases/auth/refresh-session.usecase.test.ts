import { RefreshSession } from '../../../../../src/domain/use-cases/auth/refresh-session.usecase';
import { RefreshSessionDto } from '../../../../../src/domain/dtos/auth/refresh-session.dto';
import { RefreshTokenEntity } from '../../../../../src/domain/entities/auth/refresh-token.entity';
import { CustomError } from '../../../../../src/domain/errors/custom.error';
import {
    createMockRefreshTokenGenerator,
    createMockRefreshTokenRepository,
    createMockTokenSigner,
    createMockUserRepository,
    makeUserEntity,
} from '../../../../helpers/mocks';

describe('RefreshSession UseCase', () => {
    const [, dto] = RefreshSessionDto.create({ refreshToken: 'old-refresh-token' });

    it('should rotate refresh token and issue new accessToken when valid', async () => {
        const userRepo = createMockUserRepository();
        const refreshRepo = createMockRefreshTokenRepository();
        const signer = createMockTokenSigner();
        const generator = createMockRefreshTokenGenerator();

        generator.hash
            .mockReturnValueOnce('old-hash')
            .mockReturnValueOnce('new-hash');
        generator.generate.mockReturnValue('new-refresh-token');
        refreshRepo.findByHash.mockResolvedValue(
            new RefreshTokenEntity({
                id: 'rt-1',
                userId: 'user-1',
                token: 'old-hash',
                expiresAt: new Date(Date.now() + 60_000),
            }),
        );
        userRepo.getById.mockResolvedValue(makeUserEntity({ id: 'user-1', isConfirmed: true }));
        signer.sign.mockResolvedValue('new-access-token');

        const result = await new RefreshSession(userRepo, refreshRepo, signer, generator).execute(
            dto!,
        );

        expect(result).toEqual({
            accessToken: 'new-access-token',
            refreshToken: 'new-refresh-token',
        });
        expect(refreshRepo.deleteByHash).toHaveBeenCalledWith('old-hash');
        expect(refreshRepo.save).toHaveBeenCalledWith('user-1', 'new-hash', expect.any(Date));
    });

    it('should throw unauthorized when token is not found', async () => {
        const refreshRepo = createMockRefreshTokenRepository();
        const generator = createMockRefreshTokenGenerator();
        generator.hash.mockReturnValue('missing-hash');
        refreshRepo.findByHash.mockResolvedValue(null);

        const useCase = new RefreshSession(
            createMockUserRepository(),
            refreshRepo,
            createMockTokenSigner(),
            generator,
        );

        await expect(useCase.execute(dto!)).rejects.toMatchObject({
            statusCode: 401,
            message: 'Refresh token inválido',
        });
    });

    it('should delete token and throw unauthorized when token is expired', async () => {
        const refreshRepo = createMockRefreshTokenRepository();
        const generator = createMockRefreshTokenGenerator();
        generator.hash.mockReturnValue('expired-hash');
        refreshRepo.findByHash.mockResolvedValue(
            new RefreshTokenEntity({
                id: 'rt-1',
                userId: 'user-1',
                token: 'expired-hash',
                expiresAt: new Date(Date.now() - 1_000),
            }),
        );

        const useCase = new RefreshSession(
            createMockUserRepository(),
            refreshRepo,
            createMockTokenSigner(),
            generator,
        );

        await expect(useCase.execute(dto!)).rejects.toMatchObject({
            statusCode: 401,
            message: 'Refresh token expirado',
        });
        expect(refreshRepo.deleteByHash).toHaveBeenCalledWith('expired-hash');
    });

    it('should delete token and throw unauthorized if user no longer exists (404)', async () => {
        const userRepo = createMockUserRepository();
        const refreshRepo = createMockRefreshTokenRepository();
        const generator = createMockRefreshTokenGenerator();
        generator.hash.mockReturnValue('hash');
        refreshRepo.findByHash.mockResolvedValue(
            new RefreshTokenEntity({
                id: 'rt-1',
                userId: 'user-1',
                token: 'hash',
                expiresAt: new Date(Date.now() + 60_000),
            }),
        );
        userRepo.getById.mockRejectedValue(CustomError.notFound('Usuario no encontrado'));

        const useCase = new RefreshSession(
            userRepo,
            refreshRepo,
            createMockTokenSigner(),
            generator,
        );

        await expect(useCase.execute(dto!)).rejects.toMatchObject({
            statusCode: 401,
            message: 'Sesión inválida',
        });
        expect(refreshRepo.deleteByHash).toHaveBeenCalledWith('hash');
    });

    it('should rethrow non-404 errors from userRepository.getById', async () => {
        const userRepo = createMockUserRepository();
        const refreshRepo = createMockRefreshTokenRepository();
        const generator = createMockRefreshTokenGenerator();
        generator.hash.mockReturnValue('hash');
        refreshRepo.findByHash.mockResolvedValue(
            new RefreshTokenEntity({
                id: 'rt-1',
                userId: 'user-1',
                token: 'hash',
                expiresAt: new Date(Date.now() + 60_000),
            }),
        );
        userRepo.getById.mockRejectedValue(new Error('DB connection lost'));

        const useCase = new RefreshSession(
            userRepo,
            refreshRepo,
            createMockTokenSigner(),
            generator,
        );

        await expect(useCase.execute(dto!)).rejects.toThrow('DB connection lost');
    });

    it('should delete token and throw forbidden if user is not confirmed', async () => {
        const userRepo = createMockUserRepository();
        const refreshRepo = createMockRefreshTokenRepository();
        const generator = createMockRefreshTokenGenerator();
        generator.hash.mockReturnValue('hash');
        refreshRepo.findByHash.mockResolvedValue(
            new RefreshTokenEntity({
                id: 'rt-1',
                userId: 'user-1',
                token: 'hash',
                expiresAt: new Date(Date.now() + 60_000),
            }),
        );
        userRepo.getById.mockResolvedValue(makeUserEntity({ isConfirmed: false }));

        const useCase = new RefreshSession(
            userRepo,
            refreshRepo,
            createMockTokenSigner(),
            generator,
        );

        await expect(useCase.execute(dto!)).rejects.toMatchObject({
            statusCode: 403,
            message: 'La cuenta no está confirmada',
        });
        expect(refreshRepo.deleteByHash).toHaveBeenCalledWith('hash');
    });
});
