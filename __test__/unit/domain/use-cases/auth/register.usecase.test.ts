import { Register } from '../../../../../src/domain/use-cases/auth/register.usecase';
import { RegisterDto } from '../../../../../src/domain/dtos/auth/register.dto';
import { ConfirmationCodeEntity } from '../../../../../src/domain/entities/auth/confirmation-code.entity';
import {
    createMockConfirmationCodeRepository,
    createMockEmailSender,
    createMockPasswordHasher,
    createMockUserRepository,
    makeUserEntity,
} from '../../../../helpers/mocks';

describe('Register UseCase', () => {
    const [, dto] = RegisterDto.create({
        name: 'Omar Noyola',
        username: 'omar_dev',
        email: 'omar@example.com',
        password: 'Password123!',
    });

    it('should hash password, create user, save 6-digit code, and send confirmation email', async () => {
        const userRepo = createMockUserRepository();
        const codeRepo = createMockConfirmationCodeRepository();
        const hasher = createMockPasswordHasher();
        const emailSender = createMockEmailSender();
        const createdUser = makeUserEntity({ isConfirmed: false });

        userRepo.findByEmail.mockResolvedValue(null);
        userRepo.findByUsername.mockResolvedValue(null);
        hasher.hash.mockResolvedValue('hashed-password');
        userRepo.create.mockResolvedValue(createdUser);
        codeRepo.save.mockResolvedValue(
            new ConfirmationCodeEntity({
                id: 'c1',
                userId: createdUser.id,
                code: '123456',
                expiresAt: new Date(),
            }),
        );

        const result = await new Register(userRepo, codeRepo, hasher, emailSender).execute(dto!);

        expect(result).toBe(createdUser);
        expect(hasher.hash).toHaveBeenCalledWith('Password123!');
        expect(userRepo.create).toHaveBeenCalledWith({
            name: 'Omar Noyola',
            username: 'omar_dev',
            email: 'omar@example.com',
            password: 'hashed-password',
        });
        expect(codeRepo.save).toHaveBeenCalledWith(
            createdUser.id,
            expect.stringMatching(/^\d{6}$/),
            expect.any(Date),
        );
        const savedCode = codeRepo.save.mock.calls[0][1];
        expect(emailSender.sendConfirmationEmail).toHaveBeenCalledWith(
            createdUser.email,
            createdUser.name,
            savedCode,
        );
    });

    it('should throw badRequest if email already exists', async () => {
        const userRepo = createMockUserRepository();
        userRepo.findByEmail.mockResolvedValue(makeUserEntity());

        const useCase = new Register(
            userRepo,
            createMockConfirmationCodeRepository(),
            createMockPasswordHasher(),
            createMockEmailSender(),
        );

        await expect(useCase.execute(dto!)).rejects.toMatchObject({
            statusCode: 400,
            message: 'Usuario ya existe',
        });
    });

    it('should throw badRequest if username already exists', async () => {
        const userRepo = createMockUserRepository();
        userRepo.findByEmail.mockResolvedValue(null);
        userRepo.findByUsername.mockResolvedValue(makeUserEntity());

        const useCase = new Register(
            userRepo,
            createMockConfirmationCodeRepository(),
            createMockPasswordHasher(),
            createMockEmailSender(),
        );

        await expect(useCase.execute(dto!)).rejects.toMatchObject({
            statusCode: 400,
            message: 'Nombre de usuario ya existe',
        });
    });
});
