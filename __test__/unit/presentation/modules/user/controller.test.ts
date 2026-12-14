import { jest } from '@jest/globals';
import { Request, Response } from 'express';
import { UserController } from '../../../../../src/presentation/modules/user/controller';
import {
    REFRESH_TOKEN_COOKIE_NAME,
    refreshTokenCookieOptions,
} from '../../../../../src/presentation/helpers';
import { RefreshTokenEntity } from '../../../../../src/domain/entities/auth/refresh-token.entity';
import {
    createMockImageStorage,
    createMockPasswordHasher,
    createMockRefreshTokenGenerator,
    createMockRefreshTokenRepository,
    createMockTokenSigner,
    createMockUserRepository,
    makeUserCredentialsEntity,
    makeUserEntity,
    makeUserSummaryEntity,
} from '../../../../helpers/mocks';

const flushPromises = () => new Promise((resolve) => setImmediate(resolve));

const createMockRes = () => {
    const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
        cookie: jest.fn().mockReturnThis(),
    };
    return res as unknown as Response & {
        status: jest.Mock;
        json: jest.Mock;
        cookie: jest.Mock;
    };
};

describe('UserController', () => {
    const setup = () => {
        const userRepository = createMockUserRepository();
        const refreshTokenRepository = createMockRefreshTokenRepository();
        const passwordHasher = createMockPasswordHasher();
        const tokenSigner = createMockTokenSigner();
        const refreshTokenGenerator = createMockRefreshTokenGenerator();
        const imageStorage = createMockImageStorage();

        const controller = new UserController({
            userRepository,
            refreshTokenRepository,
            passwordHasher,
            tokenSigner,
            refreshTokenGenerator,
            imageStorage,
        });

        return {
            controller,
            userRepository,
            refreshTokenRepository,
            passwordHasher,
            tokenSigner,
            refreshTokenGenerator,
            imageStorage,
        };
    };

    it('getProfile should return user profile', async () => {
        const { controller, userRepository } = setup();
        const user = makeUserEntity();
        userRepository.getById.mockResolvedValue(user);

        const res = createMockRes();
        controller.getProfile({ userId: 'user-1' } as Request, res);
        await flushPromises();

        expect(res.json).toHaveBeenCalledWith({
            ok: true,
            status: 200,
            message: 'Perfil obtenido correctamente',
            data: user,
        });
    });

    it('updateProfile should update profile and return user', async () => {
        const { controller, userRepository } = setup();
        const user = makeUserEntity({ name: 'Nuevo Nombre' });
        userRepository.update.mockResolvedValue(user);

        const res = createMockRes();
        controller.updateProfile(
            { userId: 'user-1', body: { values: { name: 'Nuevo Nombre' } } } as unknown as Request,
            res,
        );
        await flushPromises();

        expect(res.json).toHaveBeenCalledWith({
            ok: true,
            status: 200,
            message: 'Perfil actualizado correctamente',
            data: user,
        });
    });

    it('searchUser should return matching user summary', async () => {
        const { controller, userRepository } = setup();
        const summary = makeUserSummaryEntity();
        userRepository.findExact.mockResolvedValue(summary);

        const res = createMockRes();
        controller.searchUser(
            { userId: 'user-1', params: { query: 'collab' } } as unknown as Request,
            res,
        );
        await flushPromises();

        expect(res.json).toHaveBeenCalledWith({
            ok: true,
            status: 200,
            message: 'Usuarios obtenidos correctamente',
            data: summary,
        });
    });

    it('changePassword should set new refreshToken cookie and return accessToken', async () => {
        const {
            controller,
            userRepository,
            refreshTokenRepository,
            passwordHasher,
            tokenSigner,
            refreshTokenGenerator,
        } = setup();

        userRepository.getCredentialsById.mockResolvedValue(makeUserCredentialsEntity());
        passwordHasher.compare.mockResolvedValue(true);
        passwordHasher.hash.mockResolvedValue('new-hash');
        tokenSigner.sign.mockResolvedValue('new-access');
        refreshTokenGenerator.generate.mockReturnValue('new-refresh');
        refreshTokenGenerator.hash.mockReturnValue('new-refresh-hash');
        refreshTokenRepository.save.mockResolvedValue(
            new RefreshTokenEntity({
                id: 'rt-1',
                userId: 'user-1',
                token: 'new-refresh-hash',
                expiresAt: new Date(),
            }),
        );

        const res = createMockRes();
        controller.changePassword(
            {
                userId: 'user-1',
                body: {
                    currentPassword: 'OldPassword1!',
                    newPassword: 'NewPassword1!',
                },
            } as unknown as Request,
            res,
        );
        await flushPromises();

        expect(res.cookie).toHaveBeenCalledWith(
            REFRESH_TOKEN_COOKIE_NAME,
            'new-refresh',
            refreshTokenCookieOptions,
        );
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            ok: true,
            status: 200,
            message: 'Contraseña cambiada exitosamente',
            data: { accessToken: 'new-access' },
        });
    });

    it('should return 400 on DTO validation errors in updateProfile, searchUser, and changePassword', () => {
        const { controller } = setup();

        const res1 = createMockRes();
        controller.updateProfile({ userId: 'user-1', body: {} } as unknown as Request, res1);
        expect(res1.status).toHaveBeenCalledWith(400);
        expect(res1.json).toHaveBeenCalledWith({ error: expect.any(String) });

        const res2 = createMockRes();
        controller.searchUser(
            { userId: 'user-1', params: { query: '' } } as unknown as Request,
            res2,
        );
        expect(res2.status).toHaveBeenCalledWith(400);
        expect(res2.json).toHaveBeenCalledWith({ error: expect.any(String) });

        const res3 = createMockRes();
        controller.changePassword({ userId: 'user-1', body: {} } as unknown as Request, res3);
        expect(res3.status).toHaveBeenCalledWith(400);
        expect(res3.json).toHaveBeenCalledWith({ error: expect.any(String) });
    });
});
