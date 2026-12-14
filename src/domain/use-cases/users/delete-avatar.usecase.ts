import { ImageStorage } from '../../adapters';
import { UserEntity } from '../../entities/users';
import { UserRepository } from '../../repositories';

export class DeleteAvatar {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly imageStorage: ImageStorage,
    ) {}

    async execute(userId: string): Promise<UserEntity> {
        const user = await this.userRepository.getById(userId);
        if (!user.avatarUrl) {
            return user;
        }

        await this.imageStorage.delete(`${userId}`);

        return this.userRepository.updateAvatar(userId, null);
    }
}
