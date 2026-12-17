import { CustomError } from '../../errors/custom.error.js';
import { extractId } from '../../helpers/index.js';

export interface PasswordResetCodeEntityOptions {
    id: string;
    userId: string;
    code: string;
    attempts: number;
    expiresAt: Date;
}

export class PasswordResetCodeEntity {
    public static readonly MAX_ATTEMPTS = 5;

    public readonly id: string;
    public readonly userId: string;
    public readonly code: string;
    public readonly attempts: number;
    public readonly expiresAt: Date;

    constructor(options: PasswordResetCodeEntityOptions) {
        this.id = options.id;
        this.userId = options.userId;
        this.code = options.code;
        this.attempts = options.attempts;
        this.expiresAt = options.expiresAt;
    }

    public isExpired(now: Date = new Date()): boolean {
        return this.expiresAt.getTime() <= now.getTime();
    }

    public hasAttemptsLeft(): boolean {
        return this.attempts < PasswordResetCodeEntity.MAX_ATTEMPTS;
    }

    public static fromObject(object: Record<string, any>): PasswordResetCodeEntity {
        const { id, _id, userId, user, code, attempts, expiresAt } = object;

        const entityId = extractId(id ?? _id);
        const ownerId = extractId(user ?? userId);

        if (!entityId) throw CustomError.internalServer('El id es requerido');
        if (!ownerId) throw CustomError.internalServer('El id del usuario es requerido');
        if (!code) throw CustomError.internalServer('El código es requerido');
        if (typeof attempts !== 'number' || Number.isNaN(attempts) || attempts < 0) {
            throw CustomError.internalServer('El número de intentos es inválido');
        }
        if (!expiresAt) throw CustomError.internalServer('La fecha de expiración es requerida');

        return new PasswordResetCodeEntity({
            id: entityId,
            userId: ownerId,
            code,
            attempts,
            expiresAt: expiresAt instanceof Date ? expiresAt : new Date(expiresAt),
        });
    }
}
