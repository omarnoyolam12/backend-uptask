import { PasswordResetCodeEntity } from '../entities/auth/password-reset-code.entity.js';

export abstract class PasswordResetCodeRepository {
    abstract save(userId: string, code: string, expiresAt: Date): Promise<PasswordResetCodeEntity>;
    abstract findByUser(userId: string): Promise<PasswordResetCodeEntity | null>;
    abstract incrementAttempts(id: string): Promise<PasswordResetCodeEntity>;
    abstract deleteByUser(userId: string): Promise<void>;
}
