import { z } from 'zod';

const addCollaboratorSchema = z.object({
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

export class AddCollaboratorDto {
    private constructor(
        public readonly projectId: string,
        public readonly requesterId: string,
        public readonly userId: string,
    ) {}

    static create(props: Record<string, unknown>): [string?, AddCollaboratorDto?] {
        const result = addCollaboratorSchema.safeParse(props);

        if (!result.success) {
            return [result.error.issues[0]?.message ?? 'Datos inválidos', undefined];
        }

        const { projectId, requesterId, userId } = result.data;
        return [undefined, new AddCollaboratorDto(projectId, requesterId, userId)];
    }
}
