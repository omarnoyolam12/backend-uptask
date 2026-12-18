import { Router } from 'express';

import {
    UserMongoDatasourceImpl,
    ConfirmationCodeMongoDatasourceImpl,
    PasswordResetCodeMongoDatasourceImpl,
    RefreshTokenMongoDatasourceImpl,
} from '../../../infrastructure/datasource/mongo/index.js';
import {
    UserRepositoryImpl,
    ConfirmationCodeRepositoryImpl,
    PasswordResetCodeRepositoryImpl,
    RefreshTokenRepositoryImpl,
} from '../../../infrastructure/repository/index.js';
import {
    PasswordHasher,
    TokenSigner,
    EmailSender,
    RefreshTokenGenerator,
} from '../../../domain/adapters/index.js';
import { AuthController } from './controller.js';
import { createAuthRateLimiters } from '../../middlewares/rate-limit.middleware.js';

export class AuthRoutes {
    static routes(
        passwordHasher: PasswordHasher,
        tokenSigner: TokenSigner,
        emailSender: EmailSender,
        refreshTokenGenerator: RefreshTokenGenerator,
    ): Router {
        const router = Router();

        const {
            loginLimiter,
            refreshLimiter,
            confirmAccountLimiter,
            resendConfirmationLimiter,
            resetPasswordLimiter,
        } = createAuthRateLimiters();

        const userDatasource = new UserMongoDatasourceImpl();
        const userRepository = new UserRepositoryImpl(userDatasource);

        const confirmationCodeDatasource = new ConfirmationCodeMongoDatasourceImpl();
        const confirmationCodeRepository = new ConfirmationCodeRepositoryImpl(
            confirmationCodeDatasource,
        );

        const passwordResetCodeDatasource = new PasswordResetCodeMongoDatasourceImpl();
        const passwordResetCodeRepository = new PasswordResetCodeRepositoryImpl(
            passwordResetCodeDatasource,
        );

        const refreshTokenDatasource = new RefreshTokenMongoDatasourceImpl();
        const refreshTokenRepository = new RefreshTokenRepositoryImpl(refreshTokenDatasource);

        const authController = new AuthController({
            userRepository,
            confirmationCodeRepository,
            passwordResetCodeRepository,
            refreshTokenRepository,
            passwordHasher,
            tokenSigner,
            refreshTokenGenerator,
            emailSender,
        });

        router.post('/register', authController.register);
        router.post('/confirm-account', confirmAccountLimiter, authController.confirmAccount);
        router.post(
            '/resend-confirmation',
            resendConfirmationLimiter,
            authController.resendConfirmation,
        );
        router.post('/login', loginLimiter, authController.login);
        router.post('/refresh', refreshLimiter, authController.refreshSession);
        router.post('/logout', authController.logout);
        router.post('/forgot-password', authController.forgotPassword);
        router.post('/reset-password', resetPasswordLimiter, authController.resetPassword);

        return router;
    }
}
