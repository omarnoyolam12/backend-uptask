import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { jest } from '@jest/globals';
import {
    BcryptPasswordHasher,
    CryptoRefreshTokenGenerator,
    JoseTokenSigner,
} from '../../src/infrastructure/adapters';
import { EmailSender, ImageStorage } from '../../src/domain/adapters';
import { AuthMiddleware } from '../../src/presentation/middlewares/auth.middleware';
import { AuthRoutes } from '../../src/presentation/modules/auth/routes';
import { UserRoutes } from '../../src/presentation/modules/user/routes';
import { ProjectRoutes } from '../../src/presentation/modules/project/routes';
import { TaskRoutes } from '../../src/presentation/modules/task/routes';
import { NoteRoutes } from '../../src/presentation/modules/note/routes';

export const createIntegrationTestApp = () => {
    const app = express();
    app.set('trust proxy', 1);

    const emailSender: jest.Mocked<EmailSender> = {
        send: jest.fn<EmailSender['send']>().mockResolvedValue(undefined),
        sendConfirmationEmail: jest
            .fn<EmailSender['sendConfirmationEmail']>()
            .mockResolvedValue(undefined),
        sendResendConfirmationEmail: jest
            .fn<EmailSender['sendResendConfirmationEmail']>()
            .mockResolvedValue(undefined),
        sendPasswordResetEmail: jest
            .fn<EmailSender['sendPasswordResetEmail']>()
            .mockResolvedValue(undefined),
    };

    const passwordHasher = new BcryptPasswordHasher(4);
    const tokenSigner = new JoseTokenSigner({
        secret: 'integration-test-jwt-secret-key-1234567890',
        expiresIn: '15m',
    });
    const refreshTokenGenerator = new CryptoRefreshTokenGenerator();
    const imageStorage: jest.Mocked<ImageStorage> = {
        upload: jest
            .fn<ImageStorage['upload']>()
            .mockResolvedValue(
                'https://res.cloudinary.com/demo/image/upload/v1/uptask/avatars/u.jpg',
            ),
        delete: jest.fn<ImageStorage['delete']>().mockResolvedValue(undefined),
    };
    const authMiddleware = new AuthMiddleware(tokenSigner);

    app.use(
        cors({
            origin: ['http://localhost:5173'],
            credentials: true,
        }),
    );
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
    app.use(cookieParser());

    const apiRouter = express.Router();
    apiRouter.use(
        '/auth',
        AuthRoutes.routes(passwordHasher, tokenSigner, emailSender, refreshTokenGenerator),
    );
    apiRouter.use(authMiddleware.validateJWT);
    apiRouter.use(
        '/users',
        UserRoutes.routes(passwordHasher, tokenSigner, refreshTokenGenerator, imageStorage),
    );
    apiRouter.use('/projects', ProjectRoutes.routes(passwordHasher));
    apiRouter.use('/projects/:projectId/tasks', TaskRoutes.routes());
    apiRouter.use('/projects/:projectId/tasks/:taskId/notes', NoteRoutes.routes());

    app.use('/api', apiRouter);

    return {
        app,
        emailSender,
        imageStorage,
        tokenSigner,
        passwordHasher,
        refreshTokenGenerator,
    };
};
