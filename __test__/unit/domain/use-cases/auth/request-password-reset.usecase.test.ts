import { jest } from '@jest/globals';
import { RequestPasswordReset } from '../../../../../src/domain/use-cases/auth/request-password-reset.usecase';
import { ForgotPasswordDto } from '../../../../../src/domain/dtos/auth/forgot-password.dto';
import { PasswordResetCodeEntity } from '../../../../../src/domain/entities/auth/password-reset-code.entity';
import {
    createMockEmailSender,
    createMockPasswordResetCodeRepository,
    createMockUserRepository,
    makeUserEntity,
} from '../../../../helpers/mocks';

describe('RequestPasswordReset UseCase', () => {
    const [, dto] = ForgotPasswordDto.create({ email: 'omar@example.com' });

    it('should return without saving or sending email when user does not exist', async () => {
        const userRepository = createMockUserRepository();
        const passwordResetCodeRepository = createMockPasswordResetCodeRepository();
        const emailSender = createMockEmailSender();
        userRepository.findByEmail.mockResolvedValue(null);

        const useCase = new RequestPasswordReset(
            userRepository,
            passwordResetCodeRepository,
            emailSender,
        );

        await expect(useCase.execute(dto!)).resolves.toBeUndefined();
        expect(passwordResetCodeRepository.save).not.toHaveBeenCalled();
        expect(emailSender.sendPasswordResetEmail).not.toHaveBeenCalled();
    });

    it.each([
        ['confirmed user', true],
        ['unconfirmed user', false],
    ])(
        'should generate 6-digit code with 15 min TTL, save and send email for %s',
        async (_label, isConfirmed) => {
            const userRepository = createMockUserRepository();
            const passwordResetCodeRepository = createMockPasswordResetCodeRepository();
            const emailSender = createMockEmailSender();
            const user = makeUserEntity({ isConfirmed });

            userRepository.findByEmail.mockResolvedValue(user);
            passwordResetCodeRepository.save.mockImplementation(
                async (userId, code, expiresAt) =>
                    new PasswordResetCodeEntity({
                        id: 'reset-1',
                        userId,
                        code,
                        attempts: 0,
                        expiresAt,
                    }),
            );
            emailSender.sendPasswordResetEmail.mockResolvedValue(undefined);

            const before = Date.now();
            const useCase = new RequestPasswordReset(
                userRepository,
                passwordResetCodeRepository,
                emailSender,
            );
            await useCase.execute(dto!);
            const after = Date.now();

            expect(passwordResetCodeRepository.save).toHaveBeenCalledWith(
                user.id,
                expect.stringMatching(/^\d{6}$/),
                expect.any(Date),
            );
            const [, savedCode, savedExpiresAt] = passwordResetCodeRepository.save.mock.calls[0];
            expect(savedExpiresAt.getTime()).toBeGreaterThanOrEqual(before + 15 * 60 * 1000);
            expect(savedExpiresAt.getTime()).toBeLessThanOrEqual(after + 15 * 60 * 1000);
            expect(emailSender.sendPasswordResetEmail).toHaveBeenCalledWith(
                user.email,
                user.name,
                savedCode,
            );
        },
    );

    it('should log error and resolve when email sending fails', async () => {
        const userRepository = createMockUserRepository();
        const passwordResetCodeRepository = createMockPasswordResetCodeRepository();
        const emailSender = createMockEmailSender();
        const user = makeUserEntity();
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        userRepository.findByEmail.mockResolvedValue(user);
        passwordResetCodeRepository.save.mockResolvedValue(
            new PasswordResetCodeEntity({
                id: 'reset-1',
                userId: user.id,
                code: '123456',
                attempts: 0,
                expiresAt: new Date(Date.now() + 15 * 60 * 1000),
            }),
        );
        emailSender.sendPasswordResetEmail.mockRejectedValue(new Error('Resend down'));

        const useCase = new RequestPasswordReset(
            userRepository,
            passwordResetCodeRepository,
            emailSender,
        );

        await expect(useCase.execute(dto!)).resolves.toBeUndefined();
        expect(consoleErrorSpy).toHaveBeenCalledWith(
            'Error al enviar correo de recuperación de contraseña:',
            expect.any(Error),
        );

        consoleErrorSpy.mockRestore();
    });
});
