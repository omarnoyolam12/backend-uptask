import { UpdateProfile } from '../../../../../src/domain/use-cases/users/update-profile.usecase';
import { UpdateProfileDto } from '../../../../../src/domain/dtos/users/update-profile.dto';
import {
    createMockPasswordHasher,
    createMockUserRepository,
    makeUserCredentialsEntity,
    makeUserEntity,
} from '../../../../helpers/mocks';

describe('UpdateProfile UseCase', () => {
    it('should update name directly without checking password', async () => {
        const userRepo = createMockUserRepository();
        const hasher = createMockPasswordHasher();
        const updated = makeUserEntity({ name: 'Updated Name' });
        userRepo.update.mockResolvedValue(updated);

        const [, dto] = UpdateProfileDto.create({
            id: 'user-1',
            values: { name: 'Updated Name' },
        });

        const result = await new UpdateProfile(userRepo, hasher).execute(dto!);

        expect(result).toBe(updated);
        expect(userRepo.getCredentialsById).not.toHaveBeenCalled();
        expect(userRepo.update).toHaveBeenCalledWith(dto);
    });

    it('should verify currentPassword and email uniqueness when updating email', async () => {
        const userRepo = createMockUserRepository();
        const hasher = createMockPasswordHasher();
        const updated = makeUserEntity({ email: 'new@example.com' });

        userRepo.getCredentialsById.mockResolvedValue(makeUserCredentialsEntity());
        hasher.compare.mockResolvedValue(true);
        userRepo.findByEmail.mockResolvedValue(null);
        userRepo.update.mockResolvedValue(updated);

        const [, dto] = UpdateProfileDto.create({
            id: 'user-1',
            values: { email: 'new@example.com' },
            currentPassword: 'Password1!',
        });

        const result = await new UpdateProfile(userRepo, hasher).execute(dto!);

        expect(result).toBe(updated);
        expect(userRepo.findByEmail).toHaveBeenCalledWith('new@example.com');
    });

    it('should throw unauthorized if currentPassword does not match when updating email', async () => {
        const userRepo = createMockUserRepository();
        const hasher = createMockPasswordHasher();
        userRepo.getCredentialsById.mockResolvedValue(makeUserCredentialsEntity());
        hasher.compare.mockResolvedValue(false);

        const [, dto] = UpdateProfileDto.create({
            id: 'user-1',
            values: { email: 'new@example.com' },
            currentPassword: 'WrongPassword!',
        });

        await expect(new UpdateProfile(userRepo, hasher).execute(dto!)).rejects.toMatchObject({
            statusCode: 401,
            message: 'Credenciales inválidas',
        });
    });

    it('should throw badRequest if new email belongs to another user', async () => {
        const userRepo = createMockUserRepository();
        const hasher = createMockPasswordHasher();
        userRepo.getCredentialsById.mockResolvedValue(makeUserCredentialsEntity());
        hasher.compare.mockResolvedValue(true);
        userRepo.findByEmail.mockResolvedValue(makeUserEntity({ id: 'other-user' }));

        const [, dto] = UpdateProfileDto.create({
            id: 'user-1',
            values: { email: 'taken@example.com' },
            currentPassword: 'Password1!',
        });

        await expect(new UpdateProfile(userRepo, hasher).execute(dto!)).rejects.toMatchObject({
            statusCode: 400,
            message: 'Email ya registrado',
        });
    });

    it('should throw badRequest if new username belongs to another user', async () => {
        const userRepo = createMockUserRepository();
        const hasher = createMockPasswordHasher();
        userRepo.findByUsername.mockResolvedValue(makeUserEntity({ id: 'other-user' }));

        const [, dto] = UpdateProfileDto.create({
            id: 'user-1',
            values: { username: 'taken_user' },
        });

        await expect(new UpdateProfile(userRepo, hasher).execute(dto!)).rejects.toMatchObject({
            statusCode: 400,
            message: 'Nombre de usuario ya registrado',
        });
    });

    it('should allow keeping the same email or username belonging to the same user', async () => {
        const userRepo = createMockUserRepository();
        const hasher = createMockPasswordHasher();
        const sameUser = makeUserEntity({ id: 'user-1' });

        userRepo.getCredentialsById.mockResolvedValue(makeUserCredentialsEntity({ id: 'user-1' }));
        hasher.compare.mockResolvedValue(true);
        userRepo.findByEmail.mockResolvedValue(sameUser);
        userRepo.findByUsername.mockResolvedValue(sameUser);
        userRepo.update.mockResolvedValue(sameUser);

        const [, dto] = UpdateProfileDto.create({
            id: 'user-1',
            values: { email: sameUser.email, username: sameUser.username },
            currentPassword: 'Password1!',
        });

        await expect(new UpdateProfile(userRepo, hasher).execute(dto!)).resolves.toBe(sameUser);
    });
});
