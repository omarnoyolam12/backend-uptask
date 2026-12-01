import { z } from 'zod';

const createProjectSchema = z.object({
    managerId: z
        .string({ error: 'El ID del manager es requerido' })
        .trim()
        .min(1, 'El ID del manager es requerido'),
    name: z
        .string({ error: 'El nombre del proyecto es requerido' })
        .trim()
        .min(1, 'El nombre del proyecto es requerido'),
    client: z
        .string({ error: 'El cliente es requerido' })
        .trim()
        .min(1, 'El cliente es requerido'),
    description: z
        .string({ error: 'La descripción debe ser un texto válido' })
        .trim()
        .optional(),
});

export class CreateProjectDto {
    private constructor(
        public readonly managerId: string,
        public readonly name: string,
        public readonly client: string,
        public readonly description?: string,
    ) {}

    static create(props: Record<string, unknown>): [string?, CreateProjectDto?] {
        const result = createProjectSchema.safeParse(props);

        if (!result.success) {
            return [result.error.issues[0]?.message ?? 'Datos inválidos', undefined];
        }

        const { managerId, name, client, description } = result.data;
        return [undefined, new CreateProjectDto(managerId, name, client, description)];
    }
}
