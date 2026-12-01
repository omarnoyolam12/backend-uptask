import { CryptoRefreshTokenGenerator } from '../../../../src/infrastructure/adapters/crypto-refresh-token-generator.adapter';

describe('CryptoRefreshTokenGenerator', () => {
    it('should generate unique base64url tokens', () => {
        const generator = new CryptoRefreshTokenGenerator(32);
        const tokenA = generator.generate();
        const tokenB = generator.generate();

        expect(tokenA).toMatch(/^[A-Za-z0-9_-]+$/);
        expect(tokenA).not.toBe(tokenB);
    });

    it('should deterministically hash tokens with sha256 hex', () => {
        const generator = new CryptoRefreshTokenGenerator();
        const hash1 = generator.hash('sample-token');
        const hash2 = generator.hash('sample-token');
        const hashOther = generator.hash('other-token');

        expect(hash1).toHaveLength(64);
        expect(hash1).toBe(hash2);
        expect(hash1).not.toBe(hashOther);
    });
});
