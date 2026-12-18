import { normalizedEmailSchema } from '../../../../../src/domain/dtos/shared/email.schema';

describe('normalizedEmailSchema', () => {
    it('should trim and lowercase valid email strings before validation', () => {
        const result = normalizedEmailSchema.safeParse('  User.Name@Example.COM  ');
        expect(result.success).toBe(true);
        if (result.success) {
            expect(result.data).toBe('user.name@example.com');
        }
    });

    it('should reject invalid email strings and non-string values', () => {
        for (const bad of ['invalid', '   ', 123, undefined, null]) {
            const result = normalizedEmailSchema.safeParse(bad);
            expect(result.success).toBe(false);
            if (!result.success) {
                expect(result.error.issues[0]?.message).toBe('El email no tiene un formato válido');
            }
        }
    });
});
