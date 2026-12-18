import { Router } from 'express';
import {
    JoseTokenSigner,
    BcryptPasswordHasher,
    ResendEmailSender,
    CryptoRefreshTokenGenerator,
    CloudinaryImageStorage,
} from '../infrastructure/adapters/index.js';
import { AuthMiddleware } from './middlewares/auth.middleware.js';
import { UserRoutes } from './modules/user/routes.js';
import { AuthRoutes } from './modules/auth/routes.js';
import { ProjectRoutes } from './modules/project/routes.js';
import { TaskRoutes } from './modules/task/routes.js';
import { NoteRoutes } from './modules/note/routes.js';
import { envs } from '../config/envs.js';

export class AppRoutes {
    static get routes(): Router {
        const router = Router();

        // *Adaptadores-----------------------------------------
        const emailSender = new ResendEmailSender({
            apiKey: envs.EMAIL_API_KEY,
            from: 'UpTask <no-reply@omarnoyola.com>',
            ...(envs.NODE_ENV !== 'production' ? { devRedirectTo: envs.EMAIL_DEFAULT_FROM } : {}),
        });
        const passwordHasher = new BcryptPasswordHasher();
        const tokenSigner = new JoseTokenSigner({ secret: envs.JWT_SECRET });
        const refreshTokenGenerator = new CryptoRefreshTokenGenerator();
        const imageStorage = new CloudinaryImageStorage({
            cloudName: envs.CLOUDINARY_CLOUD_NAME,
            apiKey: envs.CLOUDINARY_API_KEY,
            apiSecret: envs.CLOUDINARY_API_SECRET,
            folder: 'uptask',
        });

        // *Middlewares-----------------------------------------
        const authMiddleware = new AuthMiddleware(tokenSigner);

        // *Rutas----------------------------------------------
        router.use(
            '/auth',
            AuthRoutes.routes(passwordHasher, tokenSigner, emailSender, refreshTokenGenerator),
        );

        router.use(authMiddleware.validateJWT);
        router.use(
            '/users',
            UserRoutes.routes(passwordHasher, tokenSigner, refreshTokenGenerator, imageStorage),
        );
        router.use('/projects', ProjectRoutes.routes(passwordHasher));
        router.use('/projects/:projectId/tasks', TaskRoutes.routes());
        router.use('/projects/:projectId/tasks/:taskId/notes', NoteRoutes.routes());

        return router;
    }
}
