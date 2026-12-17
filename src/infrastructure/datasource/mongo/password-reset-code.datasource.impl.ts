import { isValidObjectId } from 'mongoose';
import { PasswordResetCodeModel } from '../../../data/mongo/models/password-reset-code.model.js';
import { PasswordResetCodeDatasource } from '../../../domain/datasources/password-reset-code.datasource.js';
import { PasswordResetCodeEntity } from '../../../domain/entities/auth/password-reset-code.entity.js';
import { CustomError } from '../../../domain/errors/custom.error.js';

export class PasswordResetCodeMongoDatasourceImpl implements PasswordResetCodeDatasource {
    async save(userId: string, code: string, expiresAt: Date): Promise<PasswordResetCodeEntity> {
        if (!isValidObjectId(userId)) {
            throw CustomError.badRequest('ID de usuario no válido');
        }

        await PasswordResetCodeModel.deleteMany({ user: userId });

        const passwordResetCode = await PasswordResetCodeModel.create({
            user: userId,
            code,
            expiresAt,
        });

        return PasswordResetCodeEntity.fromObject(passwordResetCode);
    }

    async findByUser(userId: string): Promise<PasswordResetCodeEntity | null> {
        if (!isValidObjectId(userId)) {
            throw CustomError.badRequest('ID de usuario no válido');
        }

        const passwordResetCode = await PasswordResetCodeModel.findOne({ user: userId }).lean();
        if (!passwordResetCode) {
            return null;
        }

        return PasswordResetCodeEntity.fromObject(passwordResetCode);
    }

    async incrementAttempts(id: string): Promise<PasswordResetCodeEntity> {
        if (!isValidObjectId(id)) {
            throw CustomError.badRequest('ID de código no válido');
        }

        const updated = await PasswordResetCodeModel.findByIdAndUpdate(
            id,
            { $inc: { attempts: 1 } },
            { returnDocument: 'after' },
        ).lean();

        if (!updated) {
            throw CustomError.notFound('Código de recuperación no encontrado');
        }

        return PasswordResetCodeEntity.fromObject(updated);
    }

    async deleteByUser(userId: string): Promise<void> {
        if (!isValidObjectId(userId)) {
            throw CustomError.badRequest('ID de usuario no válido');
        }

        await PasswordResetCodeModel.deleteMany({ user: userId });
    }
}
