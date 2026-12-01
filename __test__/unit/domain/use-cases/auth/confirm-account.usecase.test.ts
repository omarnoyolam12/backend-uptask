import { ConfirmAccount } from '../../../../../src/domain/use-cases/auth/confirm-account.usecase';
import { ConfirmAccountDto } from '../../../../../src/domain/dtos/auth/confirm-account.dto';
import { ConfirmationCodeEntity } from '../../../../../src/domain/entities/auth/confirmation-code.entity';
import { CustomError } from '../../../../../src/domain/errors/custom.error';
import {
    createMockConfirmationCodeRepository,
    createMockUserRepository,
    makeUserEntity,
} from '../../../../helpers/mocks';

describe('ConfirmAccount UseCase', () => {
    const [, dto] = ConfirmAccountDto.create({ email: 'omar@example.com', code: '123456' });

    it('should confirm user and delete confirmation code when valid', async () => {
        const userRepo = createMockUserRepository();
        const codeRepo = createMockConfirmationCodeRepository();
        const user = makeUserEntity({ isConfirmed: false });

        userRepo.findByEmail.mockResolvedValue(user);
        codeRepo.findByUser.mockResolvedValue(
            new ConfirmationCodeEntity({
                id: 'code-1',
                userId: user.id,
                code: '123456',
                expiresAt: new Date(Date.now() + 60_000),
            }),
        );
        userRepo.markAsConfirmed.mockResolvedValue(makeUserEntity({ isConfirmed: true }));

        await new ConfirmAccount(userRepo, codeRepo).execute(dto!);

        expect(userRepo.markAsConfirmed).toHaveBeenCalledWith(user.id);
        expect(codeRepo.deleteByUser).toHaveBeenCalledWith(user.id);
    });

    it('should throw notFound if user does not exist', async () => {
        const userRepo = createMockUserRepository();
        const codeRepo = createMockConfirmationCodeRepository();
        userRepo.findByEmail.mockResolvedValue(null);

        await expect(new ConfirmAccount(userRepo, codeRepo).execute(dto!)).rejects.toMatchObject({
            statusCode: 404,
            message: 'Usuario no encontrado',
        });
    });

    it('should throw badRequest if account is already confirmed', async () => {
        const userRepo = createMockUserRepository();
        const codeRepo = createMockConfirmationCodeRepository();
        userRepo.findByEmail.mockResolvedValue(makeUserEntity({ isConfirmed: true }));

        await expect(new ConfirmAccount(userRepo, codeRepo).execute(dto!)).rejects.toMatchObject({
            statusCode: 400,
            message: 'La cuenta ya está confirmada',
        });
    });

    it('should throw badRequest if code is missing or mismatches', async () => {
        const userRepo = createMockUserRepository();
        const codeRepo = createMockConfirmationCodeRepository();
        userRepo.findByEmail.mockResolvedValue(makeUserEntity({ isConfirmed: false }));
        codeRepo.findByUser.mockResolvedValue(
            new ConfirmationCodeEntity({
                id: 'code-1',
                userId: 'user-1',
                code: '999999',
                expiresAt: new Date(Date.now() + 60_000),
            }),
        );

        await expect(new ConfirmAccount(userRepo, codeRepo).execute(dto!)).rejects.toMatchObject({
            statusCode: 400,
            message: 'Código de confirmación inválido',
        });

        codeRepo.findByUser.mockResolvedValue(null);
        await expect(new ConfirmAccount(userRepo, codeRepo).execute(dto!)).rejects.toBeInstanceOf(
            CustomError,
        );
    });

    it('should throw badRequest if code is expired', async () => {
        const userRepo = createMockUserRepository();
        const codeRepo = createMockConfirmationCodeRepository();
        userRepo.findByEmail.mockResolvedValue(makeUserEntity({ isConfirmed: false }));
        codeRepo.findByUser.mockResolvedValue(
            new ConfirmationCodeEntity({
                id: 'code-1',
                userId: 'user-1',
                code: '123456',
                expiresAt: new Date(Date.now() - 1_000),
            }),
        );

        await expect(new ConfirmAccount(userRepo, codeRepo).execute(dto!)).rejects.toMatchObject({
            statusCode: 400,
            message: 'El código de confirmación ha expirado',
        });
    });
});
