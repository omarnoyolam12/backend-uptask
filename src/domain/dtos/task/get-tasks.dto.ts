import { z } from 'zod';
import { TaskStatus } from '../../entities/task/index.js';

const getTasksSchema = z.object({
    projectId: z
        .string({ error: 'El ID del proyecto es requerido' })
        .trim()
        .min(1, 'El ID del proyecto es requerido'),
    requesterId: z
        .string({ error: 'El ID del usuario es requerido' })
        .trim()
        .min(1, 'El ID del usuario es requerido'),
    status: z.enum(TaskStatus, { error: 'El estado de la tarea no es válido' }).optional(),
});

export class GetTasksDto {
    private constructor(
        public readonly projectId: string,
        public readonly requesterId: string,
        public readonly status?: TaskStatus,
    ) {}

    static create(props: Record<string, unknown>): [string?, GetTasksDto?] {
        const result = getTasksSchema.safeParse(props);

        if (!result.success) {
            return [result.error.issues[0]?.message ?? 'Datos inválidos', undefined];
        }

        const { projectId, requesterId, status } = result.data;
        return [undefined, new GetTasksDto(projectId, requesterId, status)];
    }
}
