import { Router } from 'express';

import {
    UserMongoDatasourceImpl,
    RefreshTokenMongoDatasourceImpl,
} from '../../../infrastructure/datasource/mongo/index.js';
import {
    UserRepositoryImpl,
    RefreshTokenRepositoryImpl,
} from '../../../infrastructure/repository/index.js';
import { UserController } from './controller.js';
import {
    PasswordHasher,
    TokenSigner,
    RefreshTokenGenerator,
    ImageStorage,
} from '../../../domain/adapters/index.js';
import { uploadAvatarMiddleware } from '../../middlewares/upload.middleware.js';
import { createUserRateLimiters } from '../../middlewares/rate-limit.middleware.js';

export class UserRoutes {
    static routes(
        passwordHasher: PasswordHasher,
        tokenSigner: TokenSigner,
        refreshTokenGenerator: RefreshTokenGenerator,
        imageStorage: ImageStorage,
    ): Router {
        const router = Router();
        const { searchUsersLimiter } = createUserRateLimiters();

        const userDatasource = new UserMongoDatasourceImpl();
        const userRepository = new UserRepositoryImpl(userDatasource);

        const refreshTokenDatasource = new RefreshTokenMongoDatasourceImpl();
        const refreshTokenRepository = new RefreshTokenRepositoryImpl(refreshTokenDatasource);

        const controller = new UserController({
            userRepository,
            refreshTokenRepository,
            passwordHasher: passwordHasher,
            tokenSigner: tokenSigner,
            refreshTokenGenerator: refreshTokenGenerator,
            imageStorage: imageStorage,
        });

        router.get('/me', controller.getProfile);
        router.put('/me', controller.updateProfile);
        router.put('/me/avatar', uploadAvatarMiddleware, controller.uploadAvatar);
        router.delete('/me/avatar', controller.deleteAvatar);
        router.put('/me/password', controller.changePassword);
        router.get('/search/:query', searchUsersLimiter, controller.searchUser);

        return router;
    }
}
