import { BcryptPasswordHasher } from '../../../../src/infrastructure/adapters/bcrypt-password-hasher.adapter';

describe('BcryptPasswordHasher', () => {
    it('should hash a plain password and verify it via compare', async () => {
        const hasher = new BcryptPasswordHasher(4);
        const hashed = await hasher.hash('MySecret123!');

        expect(hashed).not.toBe('MySecret123!');
        await expect(hasher.compare('MySecret123!', hashed)).resolves.toBe(true);
        await expect(hasher.compare('WrongPassword!', hashed)).resolves.toBe(false);
    });
});
