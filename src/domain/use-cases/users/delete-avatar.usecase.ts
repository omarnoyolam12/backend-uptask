import { ImageStorage } from '../../adapters/index.js';
import { UserEntity } from '../../entities/users/index.js';
import { UserRepository } from '../../repositories/index.js';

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
