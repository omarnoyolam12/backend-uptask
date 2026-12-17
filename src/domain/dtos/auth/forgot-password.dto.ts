import { z } from 'zod';
import { normalizedEmailSchema } from '../shared/email.schema.js';

const forgotPasswordSchema = z.object({
    email: normalizedEmailSchema,
});

export class ForgotPasswordDto {
    private constructor(public readonly email: string) {}

    static create(props: Record<string, unknown>): [string?, ForgotPasswordDto?] {
        const result = forgotPasswordSchema.safeParse(props);

        if (!result.success) {
            return [result.error.issues[0]?.message ?? 'Datos inválidos', undefined];
        }

        const { email } = result.data;
        return [undefined, new ForgotPasswordDto(email)];
    }
}
