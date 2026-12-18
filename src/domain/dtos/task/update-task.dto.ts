import { z } from 'zod';

export interface UpdateTaskValues {
    name?: string;
    description?: string;
}

const updateTaskValuesSchema = z
    .object({
        name: z
            .string({ error: 'El nombre de la tarea debe ser un texto válido' })
            .trim()
            .min(1, 'El nombre de la tarea no puede estar vacío')
            .optional(),
        description: z
            .string({ error: 'La descripción debe ser un texto válido' })
            .trim()
            .optional(),
    })
    .refine((values) => values.name !== undefined || values.description !== undefined, {
        message: 'Debes enviar al menos un campo para actualizar',
    });

const updateTaskSchema = z.object({
    id: z
        .string({ error: 'El ID de la tarea es requerido' })
        .trim()
        .min(1, 'El ID de la tarea es requerido'),
    projectId: z
        .string({ error: 'El ID del proyecto es requerido' })
        .trim()
        .min(1, 'El ID del proyecto es requerido'),
    requesterId: z
        .string({ error: 'El ID del usuario es requerido' })
        .trim()
        .min(1, 'El ID del usuario es requerido'),
    values: updateTaskValuesSchema,
});

export class UpdateTaskDto {
    private constructor(
        public readonly id: string,
        public readonly projectId: string,
        public readonly requesterId: string,
        public readonly values: UpdateTaskValues,
    ) {}

    static create(props: Record<string, unknown>): [string?, UpdateTaskDto?] {
        const result = updateTaskSchema.safeParse(props);

        if (!result.success) {
            return [result.error.issues[0]?.message ?? 'Datos inválidos', undefined];
        }

        const { id, projectId, requesterId, values } = result.data;
        return [undefined, new UpdateTaskDto(id, projectId, requesterId, values)];
    }
}
