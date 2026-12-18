import { UserRepository } from '../../repositories/index.js';
import { SearchUserDto } from '../../dtos/users/index.js';
import { UserSummaryEntity } from '../../entities/users/index.js';

export interface SearchUsersUseCase {
    execute(searchUserDto: SearchUserDto): Promise<UserSummaryEntity>;
}

export class SearchUsers implements SearchUsersUseCase {
    constructor(private readonly userRepository: UserRepository) {}

    async execute(searchUserDto: SearchUserDto): Promise<UserSummaryEntity> {
        return this.userRepository.findExact(searchUserDto);
    }
}
