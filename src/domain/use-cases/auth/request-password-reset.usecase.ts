import { randomInt } from 'crypto';
import { EmailSender } from '../../adapters/index.js';
import { ForgotPasswordDto } from '../../dtos/auth/forgot-password.dto.js';
import { PasswordResetCodeRepository, UserRepository } from '../../repositories/index.js';

const PASSWORD_RESET_TTL_MS = 15 * 60 * 1000;

export interface RequestPasswordResetUseCase {
    execute(forgotPasswordDto: ForgotPasswordDto): Promise<void>;
}

export class RequestPasswordReset implements RequestPasswordResetUseCase {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly passwordResetCodeRepository: PasswordResetCodeRepository,
        private readonly emailSender: EmailSender,
    ) {}

    async execute(forgotPasswordDto: ForgotPasswordDto): Promise<void> {
        const user = await this.userRepository.findByEmail(forgotPasswordDto.email);

        if (!user) {
            return;
        }

        const code = randomInt(100000, 1000000).toString();
        const expiresAt = new Date(Date.now() + PASSWORD_RESET_TTL_MS);

        await this.passwordResetCodeRepository.save(user.id, code, expiresAt);

        try {
            await this.emailSender.sendPasswordResetEmail(user.email, user.name, code);
        } catch (error) {
            console.error('Error al enviar correo de recuperación de contraseña:', error);
        }
    }
}
