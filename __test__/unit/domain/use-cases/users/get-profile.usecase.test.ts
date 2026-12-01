import { GetProfile } from '../../../../../src/domain/use-cases/users/get-profile.usecase';
import { createMockUserRepository, makeUserEntity } from '../../../../helpers/mocks';

describe('GetProfile UseCase', () => {
    it('should return user profile by id', async () => {
        const userRepo = createMockUserRepository();
        const user = makeUserEntity();
        userRepo.getById.mockResolvedValue(user);

        const result = await new GetProfile(userRepo).execute('user-1');

        expect(result).toBe(user);
        expect(userRepo.getById).toHaveBeenCalledWith('user-1');
    });
});
