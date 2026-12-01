import { jest } from '@jest/globals';
import { Request, Response } from 'express';
import { AuthController } from '../../../../../src/presentation/modules/auth/controller';
import {
    REFRESH_TOKEN_COOKIE_NAME,
    refreshTokenCookieOptions,
} from '../../../../../src/presentation/helpers';
import { ConfirmationCodeEntity } from '../../../../../src/domain/entities/auth/confirmation-code.entity';
import { RefreshTokenEntity } from '../../../../../src/domain/entities/auth/refresh-token.entity';
import {
    createMockConfirmationCodeRepository,
    createMockEmailSender,
    createMockPasswordHasher,
    createMockRefreshTokenGenerator,
    createMockRefreshTokenRepository,
    createMockTokenSigner,
    createMockUserRepository,
    makeUserCredentialsEntity,
    makeUserEntity,
} from '../../../../helpers/mocks';

const flushPromises = () => new Promise((resolve) => setImmediate(resolve));

const createMockRes = () => {
    const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
        cookie: jest.fn().mockReturnThis(),
        clearCookie: jest.fn().mockReturnThis(),
    };
    return res as unknown as Response & {
        status: jest.Mock;
        json: jest.Mock;
        cookie: jest.Mock;
        clearCookie: jest.Mock;
    };
};

describe('AuthController', () => {
    const setup = () => {
        const userRepository = createMockUserRepository();
        const confirmationCodeRepository = createMockConfirmationCodeRepository();
        const refreshTokenRepository = createMockRefreshTokenRepository();
        const passwordHasher = createMockPasswordHasher();
        const tokenSigner = createMockTokenSigner();
        const refreshTokenGenerator = createMockRefreshTokenGenerator();
        const emailSender = createMockEmailSender();

        const controller = new AuthController({
            userRepository,
            confirmationCodeRepository,
            refreshTokenRepository,
            passwordHasher,
            tokenSigner,
            refreshTokenGenerator,
            emailSender,
        });

        return {
            controller,
            userRepository,
            confirmationCodeRepository,
            refreshTokenRepository,
            passwordHasher,
            tokenSigner,
            refreshTokenGenerator,
            emailSender,
        };
    };

    it('register should return 400 on invalid DTO', () => {
        const { controller } = setup();
        const req = { body: { email: 'invalid' } } as Request;
        const res = createMockRes();

        controller.register(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ error: expect.any(String) });
    });

    it('register should return success payload when valid', async () => {
        const { controller, userRepository, confirmationCodeRepository, passwordHasher } = setup();
        const user = makeUserEntity({ isConfirmed: false });

        userRepository.findByEmail.mockResolvedValue(null);
        userRepository.findByUsername.mockResolvedValue(null);
        passwordHasher.hash.mockResolvedValue('hash');
        userRepository.create.mockResolvedValue(user);
        confirmationCodeRepository.save.mockResolvedValue(
            new ConfirmationCodeEntity({
                id: 'c1',
                userId: user.id,
                code: '123456',
                expiresAt: new Date(),
            }),
        );

        const req = {
            body: {
                name: 'Omar Noyola',
                username: 'omar_dev',
                email: 'omar@example.com',
                password: 'Password123!',
            },
        } as Request;
        const res = createMockRes();

        controller.register(req, res);
        await flushPromises();

        expect(res.json).toHaveBeenCalledWith({
            success: true,
            status: 201,
            message: 'Usuario registrado exitosamente',
            data: user,
        });
    });

    it('confirmAccount should return 400 on DTO error and 200 payload when confirmed', async () => {
        const { controller, userRepository, confirmationCodeRepository } = setup();
        const resBad = createMockRes();
        controller.confirmAccount({ body: {} } as Request, resBad);
        expect(resBad.status).toHaveBeenCalledWith(400);

        const user = makeUserEntity({ isConfirmed: false });
        userRepository.findByEmail.mockResolvedValue(user);
        confirmationCodeRepository.findByUser.mockResolvedValue(
            new ConfirmationCodeEntity({
                id: 'c1',
                userId: user.id,
                code: '123456',
                expiresAt: new Date(Date.now() + 60_000),
            }),
        );
        userRepository.markAsConfirmed.mockResolvedValue(makeUserEntity({ isConfirmed: true }));

        const resOk = createMockRes();
        controller.confirmAccount(
            { body: { email: 'omar@example.com', code: '123456' } } as Request,
            resOk,
        );
        await flushPromises();

        expect(resOk.json).toHaveBeenCalledWith({
            success: true,
            status: 200,
            message: 'Cuenta confirmada exitosamente',
        });
    });

    it('resendConfirmation should return 400 on invalid body and success payload when valid', async () => {
        const { controller, userRepository } = setup();
        const resBad = createMockRes();
        controller.resendConfirmation({ body: { email: 'bad' } } as Request, resBad);
        expect(resBad.status).toHaveBeenCalledWith(400);

        userRepository.findByEmail.mockResolvedValue(null);
        const resOk = createMockRes();
        controller.resendConfirmation({ body: { email: 'omar@example.com' } } as Request, resOk);
        await flushPromises();

        expect(resOk.json).toHaveBeenCalledWith({
            success: true,
            status: 200,
            message: 'Código de confirmación reenviado exitosamente',
        });
    });

    it('login should set refreshToken cookie and return accessToken + user', async () => {
        const {
            controller,
            userRepository,
            refreshTokenRepository,
            passwordHasher,
            tokenSigner,
            refreshTokenGenerator,
        } = setup();
        const user = makeUserEntity();

        userRepository.getCredentialsByEmail.mockResolvedValue(makeUserCredentialsEntity());
        passwordHasher.compare.mockResolvedValue(true);
        userRepository.getById.mockResolvedValue(user);
        tokenSigner.sign.mockResolvedValue('access-123');
        refreshTokenGenerator.generate.mockReturnValue('refresh-123');
        refreshTokenGenerator.hash.mockReturnValue('refresh-hash');
        refreshTokenRepository.save.mockResolvedValue(
            new RefreshTokenEntity({
                id: 'rt-1',
                userId: user.id,
                token: 'refresh-hash',
                expiresAt: new Date(),
            }),
        );

        const res = createMockRes();
        controller.login(
            { body: { email: 'omar@example.com', password: 'Password123!' } } as Request,
            res,
        );
        await flushPromises();

        expect(res.cookie).toHaveBeenCalledWith(
            REFRESH_TOKEN_COOKIE_NAME,
            'refresh-123',
            refreshTokenCookieOptions,
        );
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            success: true,
            status: 200,
            message: 'Usuario logueado exitosamente',
            data: { accessToken: 'access-123', user },
        });
    });

    it('refreshSession should read cookie, rotate token, and return new accessToken', async () => {
        const {
            controller,
            userRepository,
            refreshTokenRepository,
            tokenSigner,
            refreshTokenGenerator,
        } = setup();

        const resBad = createMockRes();
        controller.refreshSession({ cookies: {} } as unknown as Request, resBad);
        expect(resBad.status).toHaveBeenCalledWith(400);

        refreshTokenGenerator.hash.mockReturnValue('hash');
        refreshTokenGenerator.generate.mockReturnValue('new-refresh');
        refreshTokenRepository.findByHash.mockResolvedValue(
            new RefreshTokenEntity({
                id: 'rt-1',
                userId: 'user-1',
                token: 'hash',
                expiresAt: new Date(Date.now() + 60_000),
            }),
        );
        userRepository.getById.mockResolvedValue(makeUserEntity());
        tokenSigner.sign.mockResolvedValue('new-access');

        const resOk = createMockRes();
        controller.refreshSession(
            { cookies: { [REFRESH_TOKEN_COOKIE_NAME]: 'old-refresh' } } as unknown as Request,
            resOk,
        );
        await flushPromises();

        expect(resOk.cookie).toHaveBeenCalledWith(
            REFRESH_TOKEN_COOKIE_NAME,
            'new-refresh',
            refreshTokenCookieOptions,
        );
        expect(resOk.status).toHaveBeenCalledWith(200);
        expect(resOk.json).toHaveBeenCalledWith({
            success: true,
            status: 200,
            message: 'Sesión actualizada exitosamente',
            data: { accessToken: 'new-access' },
        });
    });

    it('logout should clear cookie and return 200', async () => {
        const { controller, refreshTokenGenerator } = setup();

        const resBad = createMockRes();
        controller.logout({ cookies: {} } as unknown as Request, resBad);
        expect(resBad.status).toHaveBeenCalledWith(400);

        refreshTokenGenerator.hash.mockReturnValue('hash');
        const resOk = createMockRes();
        controller.logout(
            { cookies: { [REFRESH_TOKEN_COOKIE_NAME]: 'raw-refresh' } } as unknown as Request,
            resOk,
        );
        await flushPromises();

        expect(resOk.clearCookie).toHaveBeenCalledWith(
            REFRESH_TOKEN_COOKIE_NAME,
            refreshTokenCookieOptions,
        );
        expect(resOk.status).toHaveBeenCalledWith(200);
        expect(resOk.json).toHaveBeenCalledWith({
            success: true,
            status: 200,
            message: 'Sesión cerrada exitosamente',
        });
    });
});
