import { z } from 'zod';
import { createOptionalDateSchema } from '../shared/date.schema.js';

export interface UpdateProjectValues {
    name?: string;
    client?: string;
    description?: string;
    deadline?: Date;
}

const updateProjectValuesSchema = z
    .object({
        name: z
            .string({ error: 'El nombre del proyecto debe ser un texto válido' })
            .trim()
            .min(1, 'El nombre del proyecto no puede estar vacío')
            .optional(),
        client: z
            .string({ error: 'El cliente debe ser un texto válido' })
            .trim()
            .min(1, 'El cliente no puede estar vacío')
            .optional(),
        description: z
            .string({ error: 'La descripción debe ser un texto válido' })
            .trim()
            .optional(),
        deadline: createOptionalDateSchema('La fecha límite debe ser una fecha válida'),
    })
    .refine(
        (values) =>
            values.name !== undefined ||
            values.client !== undefined ||
            values.description !== undefined ||
            values.deadline !== undefined,
        { message: 'Debes enviar al menos un campo para actualizar' },
    );

const updateProjectSchema = z.object({
    id: z
        .string({ error: 'El ID del proyecto es requerido' })
        .trim()
        .min(1, 'El ID del proyecto es requerido'),
    requesterId: z
        .string({ error: 'El ID del usuario es requerido' })
        .trim()
        .min(1, 'El ID del usuario es requerido'),
    values: updateProjectValuesSchema,
});

export class UpdateProjectDto {
    private constructor(
        public readonly id: string,
        public readonly requesterId: string,
        public readonly values: UpdateProjectValues,
    ) {}

    static create(props: Record<string, unknown>): [string?, UpdateProjectDto?] {
        const result = updateProjectSchema.safeParse(props);

        if (!result.success) {
            return [result.error.issues[0]?.message ?? 'Datos inválidos', undefined];
        }

        const { id, requesterId, values } = result.data;
        return [undefined, new UpdateProjectDto(id, requesterId, values)];
    }
}
