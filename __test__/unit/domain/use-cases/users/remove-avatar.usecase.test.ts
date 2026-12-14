import { RemoveAvatar } from '../../../../../src/domain/use-cases/users/remove-avatar.usecase';
import {
    createMockImageStorage,
    createMockUserRepository,
    makeUserEntity,
} from '../../../../helpers/mocks';

describe('RemoveAvatar', () => {
    it('should delete avatar by fixed key avatars/<userId> and clear avatarUrl when user has avatar', async () => {
        const userRepository = createMockUserRepository();
        const imageStorage = createMockImageStorage();
        const currentUser = makeUserEntity({
            id: 'user-1',
            avatarUrl: 'https://cdn.example.com/v1/uptask/avatars/user-1.png',
        });
        const updatedUser = makeUserEntity({ id: 'user-1', avatarUrl: undefined });

        userRepository.getById.mockResolvedValue(currentUser);
        imageStorage.delete.mockResolvedValue(undefined);
        userRepository.updateAvatar.mockResolvedValue(updatedUser);

        const result = await new RemoveAvatar(userRepository, imageStorage).execute('user-1');

        expect(userRepository.getById).toHaveBeenCalledWith('user-1');
        expect(imageStorage.delete).toHaveBeenCalledWith('avatars/user-1');
        expect(userRepository.updateAvatar).toHaveBeenCalledWith('user-1', null);
        expect(result).toEqual(updatedUser);
    });

    it('should return user without calling storage or updateAvatar when user has no avatar', async () => {
        const userRepository = createMockUserRepository();
        const imageStorage = createMockImageStorage();
        const currentUser = makeUserEntity({ id: 'user-1', avatarUrl: undefined });

        userRepository.getById.mockResolvedValue(currentUser);

        const result = await new RemoveAvatar(userRepository, imageStorage).execute('user-1');

        expect(userRepository.getById).toHaveBeenCalledWith('user-1');
        expect(imageStorage.delete).not.toHaveBeenCalled();
        expect(userRepository.updateAvatar).not.toHaveBeenCalled();
        expect(result).toEqual(currentUser);
    });
});
