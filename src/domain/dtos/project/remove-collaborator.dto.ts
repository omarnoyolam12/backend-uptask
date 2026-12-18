import { z } from 'zod';

const removeCollaboratorSchema = z.object({
    projectId: z
        .string({ error: 'El ID del proyecto es requerido' })
        .trim()
        .min(1, 'El ID del proyecto es requerido'),
    requesterId: z
        .string({ error: 'El ID del solicitante es requerido' })
        .trim()
        .min(1, 'El ID del solicitante es requerido'),
    userId: z
        .string({ error: 'El ID del usuario es requerido' })
        .trim()
        .min(1, 'El ID del usuario es requerido'),
});

export class RemoveCollaboratorDto {
    private constructor(
        public readonly projectId: string,
        public readonly requesterId: string,
        public readonly userId: string,
    ) {}

    static create(props: Record<string, unknown>): [string?, RemoveCollaboratorDto?] {
        const result = removeCollaboratorSchema.safeParse(props);

        if (!result.success) {
            return [result.error.issues[0]?.message ?? 'Datos inválidos', undefined];
        }

        const { projectId, requesterId, userId } = result.data;
        return [undefined, new RemoveCollaboratorDto(projectId, requesterId, userId)];
    }
}
