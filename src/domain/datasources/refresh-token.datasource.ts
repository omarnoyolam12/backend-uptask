import { RefreshTokenEntity } from '../entities/auth/refresh-token.entity.js';

export abstract class RefreshTokenDatasource {
    abstract save(userId: string, tokenHash: string, expiresAt: Date): Promise<RefreshTokenEntity>;
    abstract findByHash(tokenHash: string): Promise<RefreshTokenEntity | null>;
    abstract deleteByHash(tokenHash: string): Promise<void>;
    abstract deleteByUser(userId: string): Promise<void>;
}
