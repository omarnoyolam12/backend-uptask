import { z } from 'zod';
import { TaskStatus } from '../../entities/task/index.js';

const updateTaskStatusSchema = z.object({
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
    status: z.enum(TaskStatus, { error: 'El estado de la tarea no es válido' }),
});

export class UpdateTaskStatusDto {
    private constructor(
        public readonly id: string,
        public readonly projectId: string,
        public readonly requesterId: string,
        public readonly status: TaskStatus,
    ) {}

    static create(props: Record<string, unknown>): [string?, UpdateTaskStatusDto?] {
        const result = updateTaskStatusSchema.safeParse(props);

        if (!result.success) {
            return [result.error.issues[0]?.message ?? 'Datos inválidos', undefined];
        }

        const { id, projectId, requesterId, status } = result.data;
        return [undefined, new UpdateTaskStatusDto(id, projectId, requesterId, status)];
    }
}
