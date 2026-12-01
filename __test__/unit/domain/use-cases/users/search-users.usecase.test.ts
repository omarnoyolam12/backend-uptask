import { SearchUsers } from '../../../../../src/domain/use-cases/users/search-users.usecase';
import { SearchUserDto } from '../../../../../src/domain/dtos/users/search-user.dto';
import { createMockUserRepository, makeUserSummaryEntity } from '../../../../helpers/mocks';

describe('SearchUsers UseCase', () => {
    it('should delegate exact search to userRepository', async () => {
        const userRepo = createMockUserRepository();
        const summary = makeUserSummaryEntity();
        userRepo.findExact.mockResolvedValue(summary);
        const [, dto] = SearchUserDto.create({ requesterId: 'req-1', query: 'collab' });

        const result = await new SearchUsers(userRepo).execute(dto!);

        expect(result).toBe(summary);
        expect(userRepo.findExact).toHaveBeenCalledWith(dto);
    });
});
