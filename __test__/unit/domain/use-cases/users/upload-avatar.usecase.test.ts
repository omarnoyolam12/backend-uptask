import { UploadAvatar } from '../../../../../src/domain/use-cases/users/upload-avatar.usecase';
import { UpdateAvatarDto } from '../../../../../src/domain/dtos/users/update-avatar.dto';
import {
    createMockImageStorage,
    createMockUserRepository,
    makeUserEntity,
} from '../../../../helpers/mocks';

describe('UploadAvatar', () => {
    it('should upload avatar with fixed key avatars/<userId> and update user avatarUrl', async () => {
        const userRepository = createMockUserRepository();
        const imageStorage = createMockImageStorage();
        const updatedUser = makeUserEntity({
            id: 'user-1',
            avatarUrl: 'https://cdn.example.com/v1/uptask/avatars/user-1.png',
        });

        imageStorage.upload.mockResolvedValue(
            'https://cdn.example.com/v1/uptask/avatars/user-1.png',
        );
        userRepository.updateAvatar.mockResolvedValue(updatedUser);

        const [, dto] = UpdateAvatarDto.create({
            id: 'user-1',
            file: {
                buffer: Buffer.from('img'),
                mimeType: 'image/png',
                size: 3,
            },
        });

        const result = await new UploadAvatar(userRepository, imageStorage).execute(dto!);

        expect(imageStorage.upload).toHaveBeenCalledWith({
            key: 'avatars/user-1',
            buffer: dto!.file.buffer,
            mimeType: 'image/png',
        });
        expect(userRepository.updateAvatar).toHaveBeenCalledWith(
            'user-1',
            'https://cdn.example.com/v1/uptask/avatars/user-1.png',
        );
        expect(result).toEqual(updatedUser);
    });
});
