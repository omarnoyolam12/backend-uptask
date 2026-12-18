import { ResetPassword } from '../../../../../src/domain/use-cases/auth/reset-password.usecase';
import { ResetPasswordDto } from '../../../../../src/domain/dtos/auth/reset-password.dto';
import { PasswordResetCodeEntity } from '../../../../../src/domain/entities/auth/password-reset-code.entity';
import { CustomError } from '../../../../../src/domain/errors/custom.error';
import {
    createMockPasswordHasher,
    createMockPasswordResetCodeRepository,
    createMockRefreshTokenRepository,
    createMockUserRepository,
    makeUserEntity,
} from '../../../../helpers/mocks';

describe('ResetPassword UseCase', () => {
    const [, dto] = ResetPasswordDto.create({
        email: 'omar@example.com',
        code: '123456',
        newPassword: 'NewPassword1!',
    });

    const makeResetCode = (overrides: Partial<PasswordResetCodeEntity> = {}) =>
        new PasswordResetCodeEntity({
            id: 'reset-1',
            userId: 'user-1',
            code: '123456',
            attempts: 0,
            expiresAt: new Date(Date.now() + 10 * 60 * 1000),
            ...overrides,
        });

    it('should throw 400 "Código inválido o expirado" when user does not exist', async () => {
        const userRepository = createMockUserRepository();
        const passwordResetCodeRepository = createMockPasswordResetCodeRepository();
        const passwordHasher = createMockPasswordHasher();
        const refreshTokenRepository = createMockRefreshTokenRepository();

        userRepository.findByEmail.mockResolvedValue(null);

        const useCase = new ResetPassword(
            userRepository,
            passwordResetCodeRepository,
            passwordHasher,
            refreshTokenRepository,
        );

        await expect(useCase.execute(dto!)).rejects.toThrow(
            CustomError.badRequest('Código inválido o expirado'),
        );
        expect(passwordResetCodeRepository.findByUser).not.toHaveBeenCalled();
    });

    it('should throw 400 "Código inválido o expirado" when reset code is missing', async () => {
        const userRepository = createMockUserRepository();
        const passwordResetCodeRepository = createMockPasswordResetCodeRepository();
        const passwordHasher = createMockPasswordHasher();
        const refreshTokenRepository = createMockRefreshTokenRepository();

        userRepository.findByEmail.mockResolvedValue(makeUserEntity());
        passwordResetCodeRepository.findByUser.mockResolvedValue(null);

        const useCase = new ResetPassword(
            userRepository,
            passwordResetCodeRepository,
            passwordHasher,
            refreshTokenRepository,
        );

        await expect(useCase.execute(dto!)).rejects.toThrow(
            CustomError.badRequest('Código inválido o expirado'),
        );
    });

    it('should throw 400 "Código inválido o expirado" when reset code is expired', async () => {
        const userRepository = createMockUserRepository();
        const passwordResetCodeRepository = createMockPasswordResetCodeRepository();
        const passwordHasher = createMockPasswordHasher();
        const refreshTokenRepository = createMockRefreshTokenRepository();

        userRepository.findByEmail.mockResolvedValue(makeUserEntity());
        passwordResetCodeRepository.findByUser.mockResolvedValue(
            makeResetCode({ expiresAt: new Date(Date.now() - 1000) }),
        );

        const useCase = new ResetPassword(
            userRepository,
            passwordResetCodeRepository,
            passwordHasher,
            refreshTokenRepository,
        );

        await expect(useCase.execute(dto!)).rejects.toThrow(
            CustomError.badRequest('Código inválido o expirado'),
        );
        expect(passwordResetCodeRepository.incrementAttempts).not.toHaveBeenCalled();
    });

    it('should throw 400 "Código inválido o expirado" when attempts are already exhausted', async () => {
        const userRepository = createMockUserRepository();
        const passwordResetCodeRepository = createMockPasswordResetCodeRepository();
        const passwordHasher = createMockPasswordHasher();
        const refreshTokenRepository = createMockRefreshTokenRepository();

        userRepository.findByEmail.mockResolvedValue(makeUserEntity());
        passwordResetCodeRepository.findByUser.mockResolvedValue(makeResetCode({ attempts: 5 }));

        const useCase = new ResetPassword(
            userRepository,
            passwordResetCodeRepository,
            passwordHasher,
            refreshTokenRepository,
        );

        await expect(useCase.execute(dto!)).rejects.toThrow(
            CustomError.badRequest('Código inválido o expirado'),
        );
        expect(passwordResetCodeRepository.incrementAttempts).not.toHaveBeenCalled();
    });

    it('should increment attempts without deleting code when incorrect code has attempts left', async () => {
        const userRepository = createMockUserRepository();
        const passwordResetCodeRepository = createMockPasswordResetCodeRepository();
        const passwordHasher = createMockPasswordHasher();
        const refreshTokenRepository = createMockRefreshTokenRepository();

        userRepository.findByEmail.mockResolvedValue(makeUserEntity());
        passwordResetCodeRepository.findByUser.mockResolvedValue(
            makeResetCode({ code: '999999', attempts: 0 }),
        );
        passwordResetCodeRepository.incrementAttempts.mockResolvedValue(
            makeResetCode({ code: '999999', attempts: 1 }),
        );

        const useCase = new ResetPassword(
            userRepository,
            passwordResetCodeRepository,
            passwordHasher,
            refreshTokenRepository,
        );

        await expect(useCase.execute(dto!)).rejects.toThrow(
            CustomError.badRequest('Código inválido o expirado'),
        );
        expect(passwordResetCodeRepository.incrementAttempts).toHaveBeenCalledWith('reset-1');
        expect(passwordResetCodeRepository.deleteByUser).not.toHaveBeenCalled();
    });

    it('should delete code when incorrect code reaches 5 attempts', async () => {
        const userRepository = createMockUserRepository();
        const passwordResetCodeRepository = createMockPasswordResetCodeRepository();
        const passwordHasher = createMockPasswordHasher();
        const refreshTokenRepository = createMockRefreshTokenRepository();
        const user = makeUserEntity();

        userRepository.findByEmail.mockResolvedValue(user);
        passwordResetCodeRepository.findByUser.mockResolvedValue(
            makeResetCode({ code: '999999', attempts: 4 }),
        );
        passwordResetCodeRepository.incrementAttempts.mockResolvedValue(
            makeResetCode({ code: '999999', attempts: 5 }),
        );

        const useCase = new ResetPassword(
            userRepository,
            passwordResetCodeRepository,
            passwordHasher,
            refreshTokenRepository,
        );

        await expect(useCase.execute(dto!)).rejects.toThrow(
            CustomError.badRequest('Código inválido o expirado'),
        );
        expect(passwordResetCodeRepository.incrementAttempts).toHaveBeenCalledWith('reset-1');
        expect(passwordResetCodeRepository.deleteByUser).toHaveBeenCalledWith(user.id);
    });

    it('should update password, delete reset code and all refresh tokens for confirmed user', async () => {
        const userRepository = createMockUserRepository();
        const passwordResetCodeRepository = createMockPasswordResetCodeRepository();
        const passwordHasher = createMockPasswordHasher();
        const refreshTokenRepository = createMockRefreshTokenRepository();
        const user = makeUserEntity({ isConfirmed: true });

        userRepository.findByEmail.mockResolvedValue(user);
        passwordResetCodeRepository.findByUser.mockResolvedValue(makeResetCode());
        passwordHasher.hash.mockResolvedValue('hashed-new-password');

        const useCase = new ResetPassword(
            userRepository,
            passwordResetCodeRepository,
            passwordHasher,
            refreshTokenRepository,
        );

        await useCase.execute(dto!);

        expect(passwordHasher.hash).toHaveBeenCalledWith('NewPassword1!');
        expect(userRepository.updatePassword).toHaveBeenCalledWith(user.id, 'hashed-new-password');
        expect(passwordResetCodeRepository.deleteByUser).toHaveBeenCalledWith(user.id);
        expect(refreshTokenRepository.deleteByUser).toHaveBeenCalledWith(user.id);
        expect(userRepository.markAsConfirmed).not.toHaveBeenCalled();
    });

    it('should also mark user as confirmed if user was unconfirmed', async () => {
        const userRepository = createMockUserRepository();
        const passwordResetCodeRepository = createMockPasswordResetCodeRepository();
        const passwordHasher = createMockPasswordHasher();
        const refreshTokenRepository = createMockRefreshTokenRepository();
        const user = makeUserEntity({ isConfirmed: false });

        userRepository.findByEmail.mockResolvedValue(user);
        passwordResetCodeRepository.findByUser.mockResolvedValue(makeResetCode());
        passwordHasher.hash.mockResolvedValue('hashed-new-password');

        const useCase = new ResetPassword(
            userRepository,
            passwordResetCodeRepository,
            passwordHasher,
            refreshTokenRepository,
        );

        await useCase.execute(dto!);

        expect(userRepository.markAsConfirmed).toHaveBeenCalledWith(user.id);
    });
});
