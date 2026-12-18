import { z } from 'zod';

const deleteProjectSchema = z.object({
    id: z
        .string({ error: 'El ID del proyecto es requerido' })
        .trim()
        .min(1, 'El ID del proyecto es requerido'),
    requesterId: z
        .string({ error: 'El ID del usuario es requerido' })
        .trim()
        .min(1, 'El ID del usuario es requerido'),
    password: z
        .string({ error: 'La contraseña es requerida' })
        .min(1, 'La contraseña es requerida'),
});

export class DeleteProjectDto {
    private constructor(
        public readonly id: string,
        public readonly requesterId: string,
        public readonly password: string,
    ) {}

    static create(props: Record<string, unknown>): [string?, DeleteProjectDto?] {
        const result = deleteProjectSchema.safeParse(props);

        if (!result.success) {
            return [result.error.issues[0]?.message ?? 'Datos inválidos', undefined];
        }

        const { id, requesterId, password } = result.data;
        return [undefined, new DeleteProjectDto(id, requesterId, password)];
    }
}
