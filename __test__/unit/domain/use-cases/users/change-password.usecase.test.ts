import { ChangePassword } from '../../../../../src/domain/use-cases/users/change-password.usercase';
import { ChangePasswordDto } from '../../../../../src/domain/dtos/users/change-password.dto';
import { RefreshTokenEntity } from '../../../../../src/domain/entities/auth/refresh-token.entity';
import {
    createMockPasswordHasher,
    createMockRefreshTokenGenerator,
    createMockRefreshTokenRepository,
    createMockTokenSigner,
    createMockUserRepository,
    makeUserCredentialsEntity,
} from '../../../../helpers/mocks';

describe('ChangePassword UseCase', () => {
    const [, dto] = ChangePasswordDto.create({
        id: 'user-1',
        currentPassword: 'OldPassword1!',
        newPassword: 'NewPassword1!',
    });

    it('should update password, revoke all refresh tokens, and issue new session tokens', async () => {
        const userRepo = createMockUserRepository();
        const refreshRepo = createMockRefreshTokenRepository();
        const hasher = createMockPasswordHasher();
        const signer = createMockTokenSigner();
        const generator = createMockRefreshTokenGenerator();

        userRepo.getCredentialsById.mockResolvedValue(
            makeUserCredentialsEntity({ id: 'user-1', password: 'old-hash' }),
        );
        hasher.compare.mockResolvedValue(true);
        hasher.hash.mockResolvedValue('new-password-hash');
        signer.sign.mockResolvedValue('new-access-token');
        generator.generate.mockReturnValue('new-refresh-token');
        generator.hash.mockReturnValue('new-refresh-hash');
        refreshRepo.save.mockResolvedValue(
            new RefreshTokenEntity({
                id: 'rt-1',
                userId: 'user-1',
                token: 'new-refresh-hash',
                expiresAt: new Date(),
            }),
        );

        const result = await new ChangePassword(
            userRepo,
            refreshRepo,
            hasher,
            signer,
            generator,
        ).execute(dto!);

        expect(result).toEqual({
            accessToken: 'new-access-token',
            refreshToken: 'new-refresh-token',
        });
        expect(userRepo.updatePassword).toHaveBeenCalledWith('user-1', 'new-password-hash');
        expect(refreshRepo.deleteByUser).toHaveBeenCalledWith('user-1');
        expect(refreshRepo.save).toHaveBeenCalledWith(
            'user-1',
            'new-refresh-hash',
            expect.any(Date),
        );
    });

    it('should throw forbidden when current password is wrong', async () => {
        const userRepo = createMockUserRepository();
        const hasher = createMockPasswordHasher();
        userRepo.getCredentialsById.mockResolvedValue(makeUserCredentialsEntity());
        hasher.compare.mockResolvedValue(false);

        const useCase = new ChangePassword(
            userRepo,
            createMockRefreshTokenRepository(),
            hasher,
            createMockTokenSigner(),
            createMockRefreshTokenGenerator(),
        );

        await expect(useCase.execute(dto!)).rejects.toMatchObject({
            statusCode: 403,
            message: 'La contraseña actual es incorrecta',
        });
    });
});
