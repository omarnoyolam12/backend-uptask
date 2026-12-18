import { Request, Response } from 'express';

import {
    UserRepository,
    ConfirmationCodeRepository,
    PasswordResetCodeRepository,
    RefreshTokenRepository,
} from '../../../domain/repositories/index.js';
import {
    RegisterDto,
    ConfirmAccountDto,
    ResendConfirmationDto,
    LoginDto,
    RefreshSessionDto,
    LogoutDto,
    ForgotPasswordDto,
    ResetPasswordDto,
} from '../../../domain/dtos/auth/index.js';
import {
    Register,
    ConfirmAccount,
    ResendConfirmation,
    Login,
    RefreshSession,
    Logout,
    RequestPasswordReset,
    ResetPassword,
} from '../../../domain/use-cases/auth/index.js';
import {
    PasswordHasher,
    EmailSender,
    TokenSigner,
    RefreshTokenGenerator,
} from '../../../domain/adapters/index.js';
import {
    handleError,
    REFRESH_TOKEN_COOKIE_NAME,
    refreshTokenCookieOptions,
} from '../../helpers/index.js';

interface AuthControllerDependecies {
    userRepository: UserRepository;
    confirmationCodeRepository: ConfirmationCodeRepository;
    passwordResetCodeRepository: PasswordResetCodeRepository;
    refreshTokenRepository: RefreshTokenRepository;
    passwordHasher: PasswordHasher;
    tokenSigner: TokenSigner;
    refreshTokenGenerator: RefreshTokenGenerator;
    emailSender: EmailSender;
}

export class AuthController {
    private readonly userRepository: UserRepository;
    private readonly confirmationCodeRepository: ConfirmationCodeRepository;
    private readonly passwordResetCodeRepository: PasswordResetCodeRepository;
    private readonly refreshTokenRepository: RefreshTokenRepository;
    private readonly passwordHasher: PasswordHasher;
    private readonly tokenSigner: TokenSigner;
    private readonly refreshTokenGenerator: RefreshTokenGenerator;
    private readonly emailSender: EmailSender;

    constructor(dependencies: AuthControllerDependecies) {
        this.userRepository = dependencies.userRepository;
        this.confirmationCodeRepository = dependencies.confirmationCodeRepository;
        this.passwordResetCodeRepository = dependencies.passwordResetCodeRepository;
        this.refreshTokenRepository = dependencies.refreshTokenRepository;
        this.passwordHasher = dependencies.passwordHasher;
        this.tokenSigner = dependencies.tokenSigner;
        this.refreshTokenGenerator = dependencies.refreshTokenGenerator;
        this.emailSender = dependencies.emailSender;
    }

    public register = (req: Request, res: Response) => {
        const [error, registerDto] = RegisterDto.create(req.body);
        if (error) return handleError(res, error);

        new Register(
            this.userRepository,
            this.confirmationCodeRepository,
            this.passwordHasher,
            this.emailSender,
        )
            .execute(registerDto!)
            .then((user) =>
                res.json({
                    success: true,
                    status: 201,
                    message: 'Usuario registrado exitosamente',
                    data: user,
                }),
            )
            .catch((error) => handleError(res, error));
    };

    public confirmAccount = (req: Request, res: Response) => {
        const [error, confirmAccountDto] = ConfirmAccountDto.create(req.body);
        if (error) return handleError(res, error);

        new ConfirmAccount(this.userRepository, this.confirmationCodeRepository)
            .execute(confirmAccountDto!)
            .then(() =>
                res.json({
                    success: true,
                    status: 200,
                    message: 'Cuenta confirmada exitosamente',
                }),
            )
            .catch((error) => handleError(res, error));
    };

    public resendConfirmation = (req: Request, res: Response) => {
        const [error, resendConfirmationDto] = ResendConfirmationDto.create(req.body);
        if (error) return handleError(res, error);

        new ResendConfirmation(
            this.userRepository,
            this.confirmationCodeRepository,
            this.emailSender,
        )
            .execute(resendConfirmationDto!)
            .then(() =>
                res.json({
                    success: true,
                    status: 200,
                    message: 'Código de confirmación reenviado exitosamente',
                }),
            )
            .catch((error) => handleError(res, error));
    };

    public login = (req: Request, res: Response) => {
        const [error, loginDto] = LoginDto.create(req.body);
        if (error) return handleError(res, error);

        new Login(
            this.userRepository,
            this.refreshTokenRepository,
            this.passwordHasher,
            this.tokenSigner,
            this.refreshTokenGenerator,
        )
            .execute(loginDto!)
            .then(({ refreshToken, accessToken, user }) => {
                res.cookie(REFRESH_TOKEN_COOKIE_NAME, refreshToken, refreshTokenCookieOptions);
                return res.status(200).json({
                    success: true,
                    status: 200,
                    message: 'Usuario logueado exitosamente',
                    data: { accessToken, user },
                });
            })
            .catch((error) => handleError(res, error));
    };

    public refreshSession = (req: Request, res: Response) => {
        const [error, refreshSessionDto] = RefreshSessionDto.create({
            refreshToken: req.cookies?.[REFRESH_TOKEN_COOKIE_NAME],
        });
        if (error) return handleError(res, error);

        new RefreshSession(
            this.userRepository,
            this.refreshTokenRepository,
            this.tokenSigner,
            this.refreshTokenGenerator,
        )
            .execute(refreshSessionDto!)
            .then(({ refreshToken, accessToken }) => {
                res.cookie(REFRESH_TOKEN_COOKIE_NAME, refreshToken, refreshTokenCookieOptions);
                return res.status(200).json({
                    success: true,
                    status: 200,
                    message: 'Sesión actualizada exitosamente',
                    data: { accessToken },
                });
            })
            .catch((error) => handleError(res, error));
    };

    public logout = (req: Request, res: Response) => {
        const [error, logoutDto] = LogoutDto.create({
            refreshToken: req.cookies?.[REFRESH_TOKEN_COOKIE_NAME],
        });
        if (error) return handleError(res, error);

        new Logout(this.refreshTokenRepository, this.refreshTokenGenerator)
            .execute(logoutDto!)
            .then(() => {
                res.clearCookie(REFRESH_TOKEN_COOKIE_NAME, refreshTokenCookieOptions);

                return res.status(200).json({
                    success: true,
                    status: 200,
                    message: 'Sesión cerrada exitosamente',
                });
            })
            .catch((error) => handleError(res, error));
    };

    public forgotPassword = (req: Request, res: Response) => {
        const [error, forgotPasswordDto] = ForgotPasswordDto.create(req.body);
        if (error) return handleError(res, error);

        new RequestPasswordReset(
            this.userRepository,
            this.passwordResetCodeRepository,
            this.emailSender,
        )
            .execute(forgotPasswordDto!)
            .then(() =>
                res.status(200).json({
                    success: true,
                    status: 200,
                    message:
                        'Si el correo está registrado, recibirás un código para restablecer tu contraseña',
                }),
            )
            .catch((error) => handleError(res, error));
    };

    public resetPassword = (req: Request, res: Response) => {
        const [error, resetPasswordDto] = ResetPasswordDto.create(req.body);
        if (error) return handleError(res, error);

        new ResetPassword(
            this.userRepository,
            this.passwordResetCodeRepository,
            this.passwordHasher,
            this.refreshTokenRepository,
        )
            .execute(resetPasswordDto!)
            .then(() =>
                res.status(200).json({
                    success: true,
                    status: 200,
                    message: 'Contraseña restablecida exitosamente',
                }),
            )
            .catch((error) => handleError(res, error));
    };
}
