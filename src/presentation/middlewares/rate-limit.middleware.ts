import { rateLimit, type RateLimitRequestHandler } from 'express-rate-limit';
import { CustomError } from '../../domain/errors/custom.error.js';
import { handleError } from '../helpers/handle-error.js';

export interface RateLimiterConfig {
    windowMs: number;
    limit: number;
    errorMessage: string;
}

export const RATE_LIMIT_CONFIGS = {
    login: {
        windowMs: 15 * 60 * 1000,
        limit: 5,
        errorMessage: 'Demasiados intentos de inicio de sesión. Intenta de nuevo en 15 minutos.',
    },
    refresh: {
        windowMs: 15 * 60 * 1000,
        limit: 30,
        errorMessage: 'Demasiadas solicitudes de renovación de sesión. Intenta de nuevo más tarde.',
    },
    confirmAccount: {
        windowMs: 15 * 60 * 1000,
        limit: 5,
        errorMessage:
            'Demasiados intentos de confirmación de cuenta. Intenta de nuevo en 15 minutos.',
    },
    resendConfirmation: {
        windowMs: 15 * 60 * 1000,
        limit: 3,
        errorMessage:
            'Demasiadas solicitudes de reenvío de código. Intenta de nuevo en 15 minutos.',
    },
    resetPassword: {
        windowMs: 15 * 60 * 1000,
        limit: 5,
        errorMessage:
            'Demasiados intentos de restablecimiento de contraseña. Intenta de nuevo en 15 minutos.',
    },
    userSearch: {
        windowMs: 60 * 1000,
        limit: 20,
        errorMessage:
            'Demasiadas búsquedas de usuarios. Espera un momento antes de intentar de nuevo.',
    },
} as const satisfies Record<string, RateLimiterConfig>;

export const createRateLimiter = ({
    windowMs,
    limit,
    errorMessage,
}: RateLimiterConfig): RateLimitRequestHandler => {
    return rateLimit({
        windowMs,
        limit,
        standardHeaders: 'draft-8',
        legacyHeaders: false,
        handler: (_req, res) => handleError(res, CustomError.tooManyRequests(errorMessage)),
    });
};

export const createAuthRateLimiters = () => ({
    loginLimiter: createRateLimiter(RATE_LIMIT_CONFIGS.login),
    refreshLimiter: createRateLimiter(RATE_LIMIT_CONFIGS.refresh),
    confirmAccountLimiter: createRateLimiter(RATE_LIMIT_CONFIGS.confirmAccount),
    resendConfirmationLimiter: createRateLimiter(RATE_LIMIT_CONFIGS.resendConfirmation),
    resetPasswordLimiter: createRateLimiter(RATE_LIMIT_CONFIGS.resetPassword),
});

export const createUserRateLimiters = () => ({
    searchUsersLimiter: createRateLimiter(RATE_LIMIT_CONFIGS.userSearch),
});
