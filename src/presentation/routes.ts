import { Router } from 'express';
import {
    JoseTokenSigner,
    BcryptPasswordHasher,
    ResendEmailSender,
    CryptoRefreshTokenGenerator,
    CloudinaryImageStorage,
} from '../infrastructure/adapters';
import { AuthMiddleware } from './middlewares/auth.middleware';
import { UserRoutes } from './modules/user/routes';
import { AuthRoutes } from './modules/auth/routes';
import { ProjectRoutes } from './modules/project/routes';
import { TaskRoutes } from './modules/task/routes';
import { NoteRoutes } from './modules/note/routes';
import { envs } from '../config/envs';

export class AppRoutes {
    static get routes(): Router {
        const router = Router();

        // *Adaptadores-----------------------------------------
        const emailSender = new ResendEmailSender({
            apiKey: envs.EMAIL_API_KEY,
            from: 'UpTask <onboarding@resend.dev>',
            ...(envs.NODE_ENV !== 'production'
                ? { devRedirectTo: 'omar.noyolam12@gmail.com' }
                : {}),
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
