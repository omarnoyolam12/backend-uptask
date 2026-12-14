import { z } from 'zod';

const MAX_AVATAR_SIZE_BYTES = 2 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export interface AvatarFileInput {
    buffer: Buffer;
    mimeType: string;
    size: number;
}

const updateAvatarSchema = z.object({
    id: z.string({ error: 'El ID es requerido' }).trim().min(1, 'El ID es requerido'),
    file: z.object(
        {
            buffer: z.custom<Buffer>((val) => Buffer.isBuffer(val) && val.length > 0, {
                message: 'El archivo de imagen es requerido',
            }),
            mimeType: z.enum(ALLOWED_MIME_TYPES, {
                error: 'Formato de imagen no permitido. Usa JPG, PNG o WEBP',
            }),
            size: z
                .number({ error: 'El tamaño del archivo es inválido' })
                .positive('El archivo no puede estar vacío')
                .max(MAX_AVATAR_SIZE_BYTES, 'La imagen no puede superar los 2 MB'),
        },
        { error: 'La imagen es requerida' },
    ),
});

export class UpdateAvatarDto {
    private constructor(
        public readonly id: string,
        public readonly file: AvatarFileInput,
    ) {}

    static create(props: Record<string, unknown>): [string?, UpdateAvatarDto?] {
        const result = updateAvatarSchema.safeParse(props);

        if (!result.success) {
            return [result.error.issues[0]?.message ?? 'Datos inválidos', undefined];
        }

        const { id, file } = result.data;
        return [undefined, new UpdateAvatarDto(id, file)];
    }
}
