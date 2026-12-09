import { z } from 'zod';

const createNoteSchema = z.object({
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
    content: z
        .string({ error: 'El contenido de la nota es requerido' })
        .trim()
        .min(1, 'El contenido de la nota es requerido'),
});

export class CreateNoteDto {
    private constructor(
        public readonly projectId: string,
        public readonly taskId: string,
        public readonly requesterId: string,
        public readonly content: string,
    ) {}

    static create(props: Record<string, unknown>): [string?, CreateNoteDto?] {
        const result = createNoteSchema.safeParse(props);

        if (!result.success) {
            return [result.error.issues[0]?.message ?? 'Datos inválidos', undefined];
        }

        const { projectId, taskId, requesterId, content } = result.data;
        return [undefined, new CreateNoteDto(projectId, taskId, requesterId, content)];
    }
}
