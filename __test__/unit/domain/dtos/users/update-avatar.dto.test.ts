import { UpdateAvatarDto } from '../../../../../src/domain/dtos/users/update-avatar.dto';

describe('UpdateAvatarDto', () => {
    const validFile = {
        buffer: Buffer.from('fake-image'),
        mimeType: 'image/png',
        size: 1024,
    };

    it('should create dto with valid id and file', () => {
        const [error, dto] = UpdateAvatarDto.create({ id: 'user-1', file: validFile });

        expect(error).toBeUndefined();
        expect(dto?.id).toBe('user-1');
        expect(dto?.file).toEqual(validFile);
    });

    it('should return error when file is missing', () => {
        const [error, dto] = UpdateAvatarDto.create({ id: 'user-1' });

        expect(error).toBe('La imagen es requerida');
        expect(dto).toBeUndefined();
    });

    it('should return error for unsupported mimeType', () => {
        const [error, dto] = UpdateAvatarDto.create({
            id: 'user-1',
            file: { ...validFile, mimeType: 'image/gif' },
        });

        expect(error).toBe('Formato de imagen no permitido. Usa JPG, PNG o WEBP');
        expect(dto).toBeUndefined();
    });

    it('should return error when file exceeds 2 MB', () => {
        const [error, dto] = UpdateAvatarDto.create({
            id: 'user-1',
            file: { ...validFile, size: 3 * 1024 * 1024 },
        });

        expect(error).toBe('La imagen no puede superar los 2 MB');
        expect(dto).toBeUndefined();
    });
});
