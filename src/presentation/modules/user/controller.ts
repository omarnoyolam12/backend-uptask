import { Request, Response } from 'express';

import { UserRepository, RefreshTokenRepository } from '../../../domain/repositories/index.js';
import {
    SearchUserDto,
    UpdateProfileDto,
    ChangePasswordDto,
    UpdateAvatarDto,
} from '../../../domain/dtos/users/index.js';
import {
    GetProfile,
    UpdateProfile,
    SearchUsers,
    ChangePassword,
    UploadAvatar,
    DeleteAvatar,
} from '../../../domain/use-cases/users/index.js';
import {
    PasswordHasher,
    TokenSigner,
    RefreshTokenGenerator,
    ImageStorage,
} from '../../../domain/adapters/index.js';
import { handleError } from '../../helpers/handle-error.js';
import { REFRESH_TOKEN_COOKIE_NAME, refreshTokenCookieOptions } from '../../helpers/index.js';

interface UserControllerDependencies {
    userRepository: UserRepository;
    refreshTokenRepository: RefreshTokenRepository;
    passwordHasher: PasswordHasher;
    tokenSigner: TokenSigner;
    refreshTokenGenerator: RefreshTokenGenerator;
    imageStorage: ImageStorage;
}

export class UserController {
    private readonly userRepository: UserRepository;
    private readonly refreshTokenRepository: RefreshTokenRepository;
    private readonly passwordHasher: PasswordHasher;
    private readonly tokenSigner: TokenSigner;
    private readonly refreshTokenGenerator: RefreshTokenGenerator;
    private readonly imageStorage: ImageStorage;

    constructor(dependencies: UserControllerDependencies) {
        this.userRepository = dependencies.userRepository;
        this.refreshTokenRepository = dependencies.refreshTokenRepository;
        this.passwordHasher = dependencies.passwordHasher;
        this.tokenSigner = dependencies.tokenSigner;
        this.refreshTokenGenerator = dependencies.refreshTokenGenerator;
        this.imageStorage = dependencies.imageStorage;
    }

    public getProfile = (req: Request, res: Response) => {
        const userId = req.userId;

        new GetProfile(this.userRepository)
            .execute(userId!)
            .then((user) =>
                res.json({
                    ok: true,
                    status: 200,
                    message: 'Perfil obtenido correctamente',
                    data: user,
                }),
            )
            .catch((error) => handleError(res, error));
    };

    public updateProfile = (req: Request, res: Response) => {
        const [error, updateProfileDto] = UpdateProfileDto.create({ id: req.userId, ...req.body });
        if (error) return handleError(res, error);

        new UpdateProfile(this.userRepository, this.passwordHasher)
            .execute(updateProfileDto!)
            .then((user) =>
                res.json({
                    ok: true,
                    status: 200,
                    message: 'Perfil actualizado correctamente',
                    data: user,
                }),
            )
            .catch((error) => handleError(res, error));
    };

    public searchUser = (req: Request, res: Response) => {
        const [error, searchUserDto] = SearchUserDto.create({
            requesterId: req.userId,
            query: req.params.query,
        });
        if (error) return handleError(res, error);

        new SearchUsers(this.userRepository)
            .execute(searchUserDto!)
            .then((user) =>
                res.json({
                    ok: true,
                    status: 200,
                    message: 'Usuarios obtenidos correctamente',
                    data: user,
                }),
            )
            .catch((error) => handleError(res, error));
    };

    public changePassword = (req: Request, res: Response) => {
        const [error, changePasswordDto] = ChangePasswordDto.create({
            id: req.userId,
            ...req.body,
        });
        if (error) return handleError(res, error);

        new ChangePassword(
            this.userRepository,
            this.refreshTokenRepository,
            this.passwordHasher,
            this.tokenSigner,
            this.refreshTokenGenerator,
        )
            .execute(changePasswordDto!)
            .then(({ refreshToken, accessToken }) => {
                res.cookie(REFRESH_TOKEN_COOKIE_NAME, refreshToken, refreshTokenCookieOptions);
                return res.status(200).json({
                    ok: true,
                    status: 200,
                    message: 'Contraseña cambiada exitosamente',
                    data: { accessToken },
                });
            })
            .catch((error) => handleError(res, error));
    };

    public uploadAvatar = (req: Request, res: Response) => {
        const file = req.file
            ? {
                  buffer: req.file.buffer,
                  mimeType: req.file.mimetype,
                  size: req.file.size,
              }
            : undefined;

        const [error, updateAvatarDto] = UpdateAvatarDto.create({
            id: req.userId,
            file,
        });
        if (error) return handleError(res, error);

        new UploadAvatar(this.userRepository, this.imageStorage)
            .execute(updateAvatarDto!)
            .then((user) =>
                res.json({
                    ok: true,
                    status: 200,
                    message: 'Foto de perfil actualizada correctamente',
                    data: user,
                }),
            )
            .catch((error) => handleError(res, error));
    };

    public deleteAvatar = (req: Request, res: Response) => {
        new DeleteAvatar(this.userRepository, this.imageStorage)
            .execute(req.userId!)
            .then((user) =>
                res.json({
                    ok: true,
                    status: 200,
                    message: 'Foto de perfil eliminada correctamente',
                    data: user,
                }),
            )
            .catch((error) => handleError(res, error));
    };
}
