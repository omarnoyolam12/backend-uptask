import { JoseTokenSigner } from '../../../../src/infrastructure/adapters/jose-token-signer.adapter';

describe('JoseTokenSigner', () => {
    const secret = 'super-secret-jwt-key-for-testing-purposes-12345';

    it('should sign and verify a valid access token', async () => {
        const signer = new JoseTokenSigner({ secret, expiresIn: '15m' });
        const token = await signer.sign({ userId: 'user-123' });

        expect(typeof token).toBe('string');
        expect(token.split('.')).toHaveLength(3);

        const payload = await signer.verify(token);
        expect(payload).toEqual({ userId: 'user-123' });
    });

    it('should return null for an invalid or tampered token', async () => {
        const signer = new JoseTokenSigner({ secret });
        const payload = await signer.verify('invalid.token.value');
        expect(payload).toBeNull();
    });

    it('should return null for a token signed with a different secret', async () => {
        const signerA = new JoseTokenSigner({ secret });
        const signerB = new JoseTokenSigner({ secret: 'different-secret-key-for-testing-123456' });

        const token = await signerA.sign({ userId: 'user-123' });
        const payload = await signerB.verify(token);

        expect(payload).toBeNull();
    });

    it('should return null for an expired token', async () => {
        const signer = new JoseTokenSigner({ secret, expiresIn: '0s' });
        const token = await signer.sign({ userId: 'user-123' });

        await new Promise((resolve) => setTimeout(resolve, 10));
        const payload = await signer.verify(token);

        expect(payload).toBeNull();
    });
});
