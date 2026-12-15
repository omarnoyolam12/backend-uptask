import { PasswordResetCodeDatasource } from '../../domain/datasources/password-reset-code.datasource';
import { PasswordResetCodeEntity } from '../../domain/entities/auth/password-reset-code.entity';
import { PasswordResetCodeRepository } from '../../domain/repositories/password-reset-code.repository';

export class PasswordResetCodeRepositoryImpl implements PasswordResetCodeRepository {
    constructor(private readonly datasource: PasswordResetCodeDatasource) {}

    save(userId: string, code: string, expiresAt: Date): Promise<PasswordResetCodeEntity> {
        return this.datasource.save(userId, code, expiresAt);
    }

    findByUser(userId: string): Promise<PasswordResetCodeEntity | null> {
        return this.datasource.findByUser(userId);
    }

    incrementAttempts(id: string): Promise<PasswordResetCodeEntity> {
        return this.datasource.incrementAttempts(id);
    }

    deleteByUser(userId: string): Promise<void> {
        return this.datasource.deleteByUser(userId);
    }
}
