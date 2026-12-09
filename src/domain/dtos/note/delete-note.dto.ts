import { z } from 'zod';

const deleteNoteSchema = z.object({
    id: z
        .string({ error: 'El ID de la nota es requerido' })
        .trim()
        .min(1, 'El ID de la nota es requerido'),
    projectId: z
        .string({ error: 'El ID del proyecto es requerido' })
        .trim()
        .min(1, 'El ID del proyecto es requerido'),
    taskId: z
        .string({ error: 'El ID de la tarea es requerido' })
        .trim()
        .min(1, 'El ID de la tarea es requerido'),
    requesterId: z
        .string({ error: 'El ID del usuario es requerido' })
        .trim()
        .min(1, 'El ID del usuario es requerido'),
});

export class DeleteNoteDto {
    private constructor(
        public readonly id: string,
        public readonly projectId: string,
        public readonly taskId: string,
        public readonly requesterId: string,
    ) {}

    static create(props: Record<string, unknown>): [string?, DeleteNoteDto?] {
        const result = deleteNoteSchema.safeParse(props);

        if (!result.success) {
            return [result.error.issues[0]?.message ?? 'Datos inválidos', undefined];
        }

        const { id, projectId, taskId, requesterId } = result.data;
        return [undefined, new DeleteNoteDto(id, projectId, taskId, requesterId)];
    }
}
