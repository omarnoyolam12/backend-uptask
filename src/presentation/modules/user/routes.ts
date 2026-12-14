import { Router } from 'express';

import {
    UserMongoDatasourceImpl,
    RefreshTokenMongoDatasourceImpl,
} from '../../../infrastructure/datasource/mongo';
import { UserRepositoryImpl, RefreshTokenRepositoryImpl } from '../../../infrastructure/repository';
import { UserController } from './controller';
import {
    PasswordHasher,
    TokenSigner,
    RefreshTokenGenerator,
    ImageStorage,
} from '../../../domain/adapters';
import { uploadAvatarMiddleware } from '../../middlewares/upload.middleware';

export class UserRoutes {
    static routes(
        passwordHasher: PasswordHasher,
        tokenSigner: TokenSigner,
        refreshTokenGenerator: RefreshTokenGenerator,
        imageStorage: ImageStorage,
    ): Router {
        const router = Router();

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
        router.get('/search/:query', controller.searchUser);

        return router;
    }
}
