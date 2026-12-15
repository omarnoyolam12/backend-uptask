import { PasswordResetCodeEntity } from '../entities/auth/password-reset-code.entity';

export abstract class PasswordResetCodeDatasource {
    abstract save(userId: string, code: string, expiresAt: Date): Promise<PasswordResetCodeEntity>;
    abstract findByUser(userId: string): Promise<PasswordResetCodeEntity | null>;
    abstract incrementAttempts(id: string): Promise<PasswordResetCodeEntity>;
    abstract deleteByUser(userId: string): Promise<void>;
}
