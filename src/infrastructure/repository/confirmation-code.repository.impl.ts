import { ConfirmationCodeDatasource } from '../../domain/datasources/confirmation-code.datasource.js';
import { ConfirmationCodeEntity } from '../../domain/entities/auth/confirmation-code.entity.js';
import { ConfirmationCodeRepository } from '../../domain/repositories/confirmation.code.repository.js';

export class ConfirmationCodeRepositoryImpl implements ConfirmationCodeRepository {
    constructor(private readonly datasource: ConfirmationCodeDatasource) {}

    save(userId: string, code: string, expiresAt: Date): Promise<ConfirmationCodeEntity> {
        return this.datasource.save(userId, code, expiresAt);
    }

    findByUser(userId: string): Promise<ConfirmationCodeEntity | null> {
        return this.datasource.findByUser(userId);
    }

    deleteByUser(userId: string): Promise<void> {
        return this.datasource.deleteByUser(userId);
    }
}
