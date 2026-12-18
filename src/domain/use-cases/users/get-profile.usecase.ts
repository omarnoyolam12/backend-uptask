import { UserRepository } from '../../repositories/index.js';
import { UserEntity } from '../../entities/users/index.js';

export interface GetProfileUseCase {
    execute(userId: string): Promise<UserEntity>;
}

export class GetProfile implements GetProfileUseCase {
    constructor(private readonly userRepository: UserRepository) {}

    async execute(userId: string): Promise<UserEntity> {
        return this.userRepository.getById(userId);
    }
}
