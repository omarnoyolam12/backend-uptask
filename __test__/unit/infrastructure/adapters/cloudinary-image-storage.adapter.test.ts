import { jest } from '@jest/globals';

const mockUploadStream = jest.fn();
const mockDestroy = jest.fn<() => Promise<unknown>>();
const mockConfig = jest.fn();

jest.unstable_mockModule('cloudinary', () => ({
    v2: {
        config: mockConfig,
        uploader: {
            upload_stream: mockUploadStream,
            destroy: mockDestroy,
        },
    },
}));

const { CloudinaryImageStorage } =
    await import('../../../../src/infrastructure/adapters/cloudinary-image-storage.adapter');

describe('CloudinaryImageStorage', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should configure cloudinary on instantiation', () => {
        new CloudinaryImageStorage({
            cloudName: 'my-cloud',
            apiKey: 'my-key',
            apiSecret: 'my-secret',
        });

        expect(mockConfig).toHaveBeenCalledWith({
            cloud_name: 'my-cloud',
            api_key: 'my-key',
            api_secret: 'my-secret',
        });
    });

    it('should upload buffer via upload_stream and resolve secure_url', async () => {
        const endMock = jest.fn();
        mockUploadStream.mockImplementation(
            (_options: unknown, cb: (err: unknown, res?: { secure_url: string }) => void) => {
                cb(null, { secure_url: 'https://cdn.example.com/avatar.png' });
                return { end: endMock };
            },
        );

        const storage = new CloudinaryImageStorage({
            cloudName: 'c',
            apiKey: 'k',
            apiSecret: 's',
        });
        const buffer = Buffer.from('image-bytes');
        const url = await storage.upload({
            key: 'avatars/user-1',
            buffer,
            mimeType: 'image/png',
        });

        expect(url).toBe('https://cdn.example.com/avatar.png');
        expect(mockUploadStream).toHaveBeenCalledWith(
            {
                public_id: 'uptask/avatars/user-1',
                overwrite: true,
                invalidate: true,
                resource_type: 'image',
            },
            expect.any(Function),
        );
        expect(endMock).toHaveBeenCalledWith(buffer);
    });

    it('should reject when upload_stream returns an error or empty result', async () => {
        mockUploadStream.mockImplementation(
            (_options: unknown, cb: (err: unknown, res?: unknown) => void) => {
                cb(new Error('Upload error'));
                return { end: jest.fn() };
            },
        );

        const storage = new CloudinaryImageStorage({ cloudName: 'c', apiKey: 'k', apiSecret: 's' });
        await expect(
            storage.upload({ key: 'k', buffer: Buffer.from('x'), mimeType: 'image/png' }),
        ).rejects.toThrow('Upload error');

        mockUploadStream.mockImplementation(
            (_options: unknown, cb: (err: unknown, res?: unknown) => void) => {
                cb(null, undefined);
                return { end: jest.fn() };
            },
        );

        await expect(
            storage.upload({ key: 'k', buffer: Buffer.from('x'), mimeType: 'image/png' }),
        ).rejects.toThrow('Error al subir la imagen a Cloudinary');
    });

    it('should delete image by key', async () => {
        mockDestroy.mockResolvedValue({ result: 'ok' });
        const storage = new CloudinaryImageStorage({ cloudName: 'c', apiKey: 'k', apiSecret: 's' });

        await storage.delete('avatars/user-1');

        expect(mockDestroy).toHaveBeenCalledWith('uptask/avatars/user-1', {
            resource_type: 'image',
            invalidate: true,
        });
    });
});
