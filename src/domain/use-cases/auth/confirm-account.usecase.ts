import { UserRepository, ConfirmationCodeRepository } from '../../repositories/index.js';
import { ConfirmAccountDto } from '../../dtos/auth/confirm-account.dto.js';
import { CustomError } from '../../errors/custom.error.js';

export interface ConfirmAccountUseCase {
    execute(confirmAccountDto: ConfirmAccountDto): Promise<void>;
}

export class ConfirmAccount implements ConfirmAccountUseCase {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly confirmationCodeRepository: ConfirmationCodeRepository,
    ) {}

    async execute(confirmAccountDto: ConfirmAccountDto): Promise<void> {
        const user = await this.userRepository.findByEmail(confirmAccountDto.email);
        if (!user) {
            throw CustomError.notFound('Usuario no encontrado');
        }

        if (user.isConfirmed) {
            throw CustomError.badRequest('La cuenta ya está confirmada');
        }

        const confirmationCode = await this.confirmationCodeRepository.findByUser(user.id);
        if (!confirmationCode || confirmationCode.code !== confirmAccountDto.code) {
            throw CustomError.badRequest('Código de confirmación inválido');
        }

        if (confirmationCode.expiresAt <= new Date()) {
            throw CustomError.badRequest('El código de confirmación ha expirado');
        }

        await this.userRepository.markAsConfirmed(user.id);
        await this.confirmationCodeRepository.deleteByUser(user.id);
    }
}
