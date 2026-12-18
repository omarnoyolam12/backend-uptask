import { v2 as cloudinary } from 'cloudinary';
import { ImageStorage, UploadImageOptions } from '../../domain/adapters/image-storage.adapter.js';
import { CustomError } from '../../domain/errors/custom.error.js';

export interface CloudinaryImageStorageOptions {
    cloudName: string;
    apiKey: string;
    apiSecret: string;
    folder?: string;
}

export class CloudinaryImageStorage implements ImageStorage {
    private readonly folder: string;

    constructor({
        cloudName,
        apiKey,
        apiSecret,
        folder = 'uptask',
    }: CloudinaryImageStorageOptions) {
        this.folder = folder.replace(/^\/+|\/+$/g, '');

        cloudinary.config({
            cloud_name: cloudName,
            api_key: apiKey,
            api_secret: apiSecret,
        });
    }

    private buildPublicId(key: string): string {
        const cleanKey = key.replace(/^\/+/, '');
        if (!this.folder || cleanKey.startsWith(`${this.folder}/`)) {
            return cleanKey;
        }
        return `${this.folder}/${cleanKey}`;
    }

    upload({ key, buffer }: UploadImageOptions): Promise<string> {
        return new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    public_id: this.buildPublicId(key),
                    overwrite: true,
                    invalidate: true,
                    resource_type: 'image',
                },
                (error, result) => {
                    if (error) {
                        return reject(
                            CustomError.internalServer(
                                error.message || 'Error al subir la imagen a Cloudinary',
                            ),
                        );
                    }
                    if (!result) {
                        return reject(
                            CustomError.internalServer('Error al subir la imagen a Cloudinary'),
                        );
                    }
                    resolve(result.secure_url);
                },
            );

            stream.end(buffer);
        });
    }

    async delete(key: string): Promise<void> {
        await cloudinary.uploader.destroy(this.buildPublicId(key), {
            resource_type: 'image',
            invalidate: true,
        });
    }
}
