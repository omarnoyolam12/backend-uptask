import multer from 'multer';
import { NextFunction, Request, Response } from 'express';
import { CustomError } from '../../domain/errors/custom.error';
import { handleError } from '../helpers/handle-error';

declare global {
    // eslint-disable-next-line @typescript-eslint/no-namespace
    namespace Express {
        interface Request {
            file?: multer.File;
        }
    }
}

const MAX_AVATAR_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: MAX_AVATAR_SIZE_BYTES,
        files: 1,
    },
    fileFilter: (_req, file, cb) => {
        if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
            return cb(
                CustomError.badRequest('Formato de imagen no permitido. Usa JPG, PNG o WEBP'),
            );
        }
        cb(null, true);
    },
});

const singleAvatar = upload.single('avatar');

export const uploadAvatarMiddleware = (req: Request, res: Response, next: NextFunction) => {
    singleAvatar(req, res, (error: unknown) => {
        if (!error) return next();

        if (error instanceof multer.MulterError) {
            if (error.code === 'LIMIT_FILE_SIZE') {
                return handleError(
                    res,
                    CustomError.badRequest('La imagen no puede superar los 2 MB'),
                );
            }
            return handleError(res, CustomError.badRequest('Error al procesar la imagen subida'));
        }

        return handleError(res, error);
    });
};
