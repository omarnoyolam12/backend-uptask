import { Login } from '../../../../../src/domain/use-cases/auth/login.usecase';
import { LoginDto } from '../../../../../src/domain/dtos/auth/login.dto';
import { RefreshTokenEntity } from '../../../../../src/domain/entities/auth/refresh-token.entity';
import {
    createMockPasswordHasher,
    createMockRefreshTokenGenerator,
    createMockRefreshTokenRepository,
    createMockTokenSigner,
    createMockUserRepository,
    makeUserCredentialsEntity,
    makeUserEntity,
} from '../../../../helpers/mocks';

describe('Login UseCase', () => {
    const [, dto] = LoginDto.create({ email: 'omar@example.com', password: 'Password123!' });

    it('should return accessToken, refreshToken, and user on valid confirmed login', async () => {
        const userRepo = createMockUserRepository();
        const refreshRepo = createMockRefreshTokenRepository();
        const hasher = createMockPasswordHasher();
        const signer = createMockTokenSigner();
        const generator = createMockRefreshTokenGenerator();

        const credentials = makeUserCredentialsEntity({ isConfirmed: true });
        const user = makeUserEntity({ isConfirmed: true });

        userRepo.getCredentialsByEmail.mockResolvedValue(credentials);
        hasher.compare.mockResolvedValue(true);
        userRepo.getById.mockResolvedValue(user);
        signer.sign.mockResolvedValue('jwt-access-token');
        generator.generate.mockReturnValue('raw-refresh-token');
        generator.hash.mockReturnValue('hashed-refresh-token');
        refreshRepo.save.mockResolvedValue(
            new RefreshTokenEntity({
                id: 'rt-1',
                userId: user.id,
                token: 'hashed-refresh-token',
                expiresAt: new Date(),
            }),
        );

        const result = await new Login(userRepo, refreshRepo, hasher, signer, generator).execute(
            dto!,
        );

        expect(result).toEqual({
            accessToken: 'jwt-access-token',
            refreshToken: 'raw-refresh-token',
            user,
        });
        expect(signer.sign).toHaveBeenCalledWith({ userId: user.id });
        expect(refreshRepo.save).toHaveBeenCalledWith(
            user.id,
            'hashed-refresh-token',
            expect.any(Date),
        );
    });

    it('should throw unauthorized if user credentials are not found', async () => {
        const userRepo = createMockUserRepository();
        userRepo.getCredentialsByEmail.mockResolvedValue(null);

        const useCase = new Login(
            userRepo,
            createMockRefreshTokenRepository(),
            createMockPasswordHasher(),
            createMockTokenSigner(),
            createMockRefreshTokenGenerator(),
        );

        await expect(useCase.execute(dto!)).rejects.toMatchObject({
            statusCode: 401,
            message: 'Credenciales incorrectas',
        });
    });

    it('should throw unauthorized if password does not match', async () => {
        const userRepo = createMockUserRepository();
        const hasher = createMockPasswordHasher();
        userRepo.getCredentialsByEmail.mockResolvedValue(makeUserCredentialsEntity());
        hasher.compare.mockResolvedValue(false);

        const useCase = new Login(
            userRepo,
            createMockRefreshTokenRepository(),
            hasher,
            createMockTokenSigner(),
            createMockRefreshTokenGenerator(),
        );

        await expect(useCase.execute(dto!)).rejects.toMatchObject({
            statusCode: 401,
            message: 'Credenciales incorrectas',
        });
    });

    it('should throw forbidden if account is not confirmed', async () => {
        const userRepo = createMockUserRepository();
        const hasher = createMockPasswordHasher();
        userRepo.getCredentialsByEmail.mockResolvedValue(
            makeUserCredentialsEntity({ isConfirmed: false }),
        );
        hasher.compare.mockResolvedValue(true);

        const useCase = new Login(
            userRepo,
            createMockRefreshTokenRepository(),
            hasher,
            createMockTokenSigner(),
            createMockRefreshTokenGenerator(),
        );

        await expect(useCase.execute(dto!)).rejects.toMatchObject({
            statusCode: 403,
            message: 'La cuenta no está confirmada',
        });
    });
});
