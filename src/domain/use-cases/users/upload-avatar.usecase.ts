import { ImageStorage } from '../../adapters';
import { UpdateAvatarDto } from '../../dtos/users';
import { UserEntity } from '../../entities/users';
import { UserRepository } from '../../repositories';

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
