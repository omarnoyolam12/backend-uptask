import { z } from 'zod';

const createTaskSchema = z.object({
    projectId: z
        .string({ error: 'El ID del proyecto es requerido' })
        .trim()
        .min(1, 'El ID del proyecto es requerido'),
    requesterId: z
        .string({ error: 'El ID del usuario es requerido' })
        .trim()
        .min(1, 'El ID del usuario es requerido'),
    name: z
        .string({ error: 'El nombre de la tarea es requerido' })
        .trim()
        .min(1, 'El nombre de la tarea es requerido'),
    description: z.string({ error: 'La descripción debe ser un texto válido' }).trim().optional(),
});

export class CreateTaskDto {
    private constructor(
        public readonly projectId: string,
        public readonly requesterId: string,
        public readonly name: string,
        public readonly description?: string,
    ) {}

    static create(props: Record<string, unknown>): [string?, CreateTaskDto?] {
        const result = createTaskSchema.safeParse(props);

        if (!result.success) {
            return [result.error.issues[0]?.message ?? 'Datos inválidos', undefined];
        }

        const { projectId, requesterId, name, description } = result.data;
        return [undefined, new CreateTaskDto(projectId, requesterId, name, description)];
    }
}
