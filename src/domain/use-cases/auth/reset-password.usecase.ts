import { PasswordHasher } from '../../adapters/index.js';
import { ResetPasswordDto } from '../../dtos/auth/reset-password.dto.js';
import { CustomError } from '../../errors/custom.error.js';
import {
    PasswordResetCodeRepository,
    RefreshTokenRepository,
    UserRepository,
} from '../../repositories/index.js';

export interface ResetPasswordUseCase {
    execute(resetPasswordDto: ResetPasswordDto): Promise<void>;
}

export class ResetPassword implements ResetPasswordUseCase {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly passwordResetCodeRepository: PasswordResetCodeRepository,
        private readonly passwordHasher: PasswordHasher,
        private readonly refreshTokenRepository: RefreshTokenRepository,
    ) {}

    async execute(resetPasswordDto: ResetPasswordDto): Promise<void> {
        const user = await this.userRepository.findByEmail(resetPasswordDto.email);
        if (!user) {
            throw CustomError.badRequest('Código inválido o expirado');
        }

        const resetCode = await this.passwordResetCodeRepository.findByUser(user.id);
        if (!resetCode || resetCode.isExpired() || !resetCode.hasAttemptsLeft()) {
            throw CustomError.badRequest('Código inválido o expirado');
        }

        if (resetCode.code !== resetPasswordDto.code) {
            const updatedCode = await this.passwordResetCodeRepository.incrementAttempts(
                resetCode.id,
            );
            if (!updatedCode.hasAttemptsLeft()) {
                await this.passwordResetCodeRepository.deleteByUser(user.id);
            }
            throw CustomError.badRequest('Código inválido o expirado');
        }

        const passwordHash = await this.passwordHasher.hash(resetPasswordDto.newPassword);
        await this.userRepository.updatePassword(user.id, passwordHash);
        await this.passwordResetCodeRepository.deleteByUser(user.id);
        await this.refreshTokenRepository.deleteByUser(user.id);

        if (!user.isConfirmed) {
            await this.userRepository.markAsConfirmed(user.id);
        }
    }
}
