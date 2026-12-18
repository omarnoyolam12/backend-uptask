declare module 'multer' {
    import type { Request, RequestHandler } from 'express';

    namespace multer {
        interface File {
            fieldname: string;
            originalname: string;
            encoding: string;
            mimetype: string;
            size: number;
            buffer: Buffer;
        }

        interface StorageEngine {
            _handleFile(
                req: Request,
                file: File,
                callback: (error?: unknown, info?: Partial<File>) => void,
            ): void;
            _removeFile(req: Request, file: File, callback: (error: Error | null) => void): void;
        }

        type FileFilterCallback = (error: Error | null, acceptFile?: boolean) => void;

        interface Options {
            storage?: StorageEngine;
            limits?: {
                fileSize?: number;
                files?: number;
            };
            fileFilter?: (req: Request, file: File, callback: FileFilterCallback) => void;
        }

        interface Multer {
            single(fieldName: string): RequestHandler;
        }
    }

    function multer(options?: multer.Options): multer.Multer;

    namespace multer {
        function memoryStorage(): StorageEngine;

        class MulterError extends Error {
            code: string;
            field?: string;
        }
    }

    export = multer;
}
