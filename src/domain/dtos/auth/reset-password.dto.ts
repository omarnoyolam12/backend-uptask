import { z } from 'zod';
import { normalizedEmailSchema } from '../shared/email.schema';

const resetPasswordSchema = z.object({
    email: normalizedEmailSchema,
    code: z
        .string({ error: 'El código es requerido' })
        .trim()
        .regex(/^\d{6}$/, 'El código debe tener exactamente 6 dígitos'),
    newPassword: z
        .string({ error: 'La nueva contraseña es requerida' })
        .min(8, 'La nueva contraseña debe tener al menos 8 caracteres')
        .regex(/[A-Z]/, 'La nueva contraseña debe contener al menos una letra mayúscula')
        .regex(/[a-z]/, 'La nueva contraseña debe contener al menos una letra minúscula')
        .regex(/[0-9]/, 'La nueva contraseña debe contener al menos un número')
        .regex(
            /[^A-Za-z0-9]/,
            'La nueva contraseña debe contener al menos un carácter especial',
        ),
});

export class ResetPasswordDto {
    private constructor(
        public readonly email: string,
        public readonly code: string,
        public readonly newPassword: string,
    ) {}

    static create(props: Record<string, unknown>): [string?, ResetPasswordDto?] {
        const result = resetPasswordSchema.safeParse(props);

        if (!result.success) {
            return [result.error.issues[0]?.message ?? 'Datos inválidos', undefined];
        }

        const { email, code, newPassword } = result.data;
        return [undefined, new ResetPasswordDto(email, code, newPassword)];
    }
}
