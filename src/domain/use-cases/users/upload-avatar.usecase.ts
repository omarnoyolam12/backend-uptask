import { ImageStorage } from '../../adapters/index.js';
import { UpdateAvatarDto } from '../../dtos/users/index.js';
import { UserEntity } from '../../entities/users/index.js';
import { UserRepository } from '../../repositories/index.js';

export class UploadAvatar {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly imageStorage: ImageStorage,
    ) {}

    async execute(dto: UpdateAvatarDto): Promise<UserEntity> {
        const avatarUrl = await this.imageStorage.upload({
            key: `${dto.id}`,
            buffer: dto.file.buffer,
            mimeType: dto.file.mimeType,
        });

        return this.userRepository.updateAvatar(dto.id, avatarUrl);
    }
}
