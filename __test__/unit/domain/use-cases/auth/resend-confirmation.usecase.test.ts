import { ResendConfirmation } from '../../../../../src/domain/use-cases/auth/resend-confirmation.usecase';
import { ResendConfirmationDto } from '../../../../../src/domain/dtos/auth/resend-confirmation.dto';
import { ConfirmationCodeEntity } from '../../../../../src/domain/entities/auth/confirmation-code.entity';
import {
    createMockConfirmationCodeRepository,
    createMockEmailSender,
    createMockUserRepository,
    makeUserEntity,
} from '../../../../helpers/mocks';

describe('ResendConfirmation UseCase', () => {
    const [, dto] = ResendConfirmationDto.create({ email: 'omar@example.com' });

    it('should save a new 6-digit code and resend confirmation email for unconfirmed user', async () => {
        const userRepo = createMockUserRepository();
        const codeRepo = createMockConfirmationCodeRepository();
        const emailSender = createMockEmailSender();
        const user = makeUserEntity({ isConfirmed: false });

        userRepo.findByEmail.mockResolvedValue(user);
        codeRepo.save.mockResolvedValue(
            new ConfirmationCodeEntity({
                id: 'c1',
                userId: user.id,
                code: '654321',
                expiresAt: new Date(),
            }),
        );

        await new ResendConfirmation(userRepo, codeRepo, emailSender).execute(dto!);

        expect(codeRepo.save).toHaveBeenCalledWith(
            user.id,
            expect.stringMatching(/^\d{6}$/),
            expect.any(Date),
        );
        const savedCode = codeRepo.save.mock.calls[0][1];
        expect(emailSender.sendResendConfirmationEmail).toHaveBeenCalledWith(
            user.email,
            user.name,
            savedCode,
        );
    });

    it('should silently return when user is not found or already confirmed', async () => {
        const userRepo = createMockUserRepository();
        const codeRepo = createMockConfirmationCodeRepository();
        const emailSender = createMockEmailSender();

        userRepo.findByEmail.mockResolvedValue(null);
        await new ResendConfirmation(userRepo, codeRepo, emailSender).execute(dto!);

        userRepo.findByEmail.mockResolvedValue(makeUserEntity({ isConfirmed: true }));
        await new ResendConfirmation(userRepo, codeRepo, emailSender).execute(dto!);

        expect(codeRepo.save).not.toHaveBeenCalled();
        expect(emailSender.sendResendConfirmationEmail).not.toHaveBeenCalled();
    });
});
