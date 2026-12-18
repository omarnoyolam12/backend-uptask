import { isValidObjectId } from 'mongoose';
import { UserModel } from '../../../data/mongo/models/user.model.js';

import { UserDatasource } from '../../../domain/datasources/user.datasource.js';
import {
    CreateUserDto,
    SearchUserDto,
    UpdateProfileDto,
} from '../../../domain/dtos/users/index.js';
import {
    UserEntity,
    UserSummaryEntity,
    UserCredentialsEntity,
} from '../../../domain/entities/users/index.js';
import { CustomError } from '../../../domain/errors/custom.error.js';

export class UserMongoDatasourceImpl implements UserDatasource {
    constructor() {}

    async create(dto: CreateUserDto): Promise<UserEntity> {
        const user = await UserModel.create({
            name: dto.name,
            username: dto.username,
            email: dto.email,
            password: dto.password,
        });

        return UserEntity.fromObject(user);
    }

    async getById(id: string): Promise<UserEntity> {
        if (!isValidObjectId(id)) {
            throw CustomError.badRequest('ID de usuario no válido');
        }

        const user = await UserModel.findById(id).lean();
        if (!user) {
            throw CustomError.notFound('Usuario no encontrado');
        }

        return UserEntity.fromObject(user);
    }

    async findByEmail(email: string): Promise<UserEntity | null> {
        const user = await UserModel.findOne({ email }).lean();
        if (!user) {
            return null;
        }

        return UserEntity.fromObject(user);
    }

    async findByUsername(username: string): Promise<UserEntity | null> {
        const user = await UserModel.findOne({ username }).lean();
        if (!user) {
            return null;
        }

        return UserEntity.fromObject(user);
    }

    async findExact(dto: SearchUserDto): Promise<UserSummaryEntity> {
        const user = await UserModel.findOne({
            [dto.searchBy]: dto.query,
            _id: { $ne: dto.requesterId },
        }).lean();

        if (!user) {
            throw CustomError.notFound('Usuario no encontrado');
        }

        return UserSummaryEntity.fromObject(user);
    }

    async getSummariesByIds(ids: string[]): Promise<UserSummaryEntity[]> {
        if (ids.length === 0) return [];

        if (ids.some((id) => !isValidObjectId(id))) {
            throw CustomError.badRequest('ID de usuario no válido');
        }

        const users = await UserModel.find({ _id: { $in: ids } })
            .select('_id name username avatarUrl')
            .lean();

        return users.map((user) => UserSummaryEntity.fromObject(user));
    }

    async getCredentialsByEmail(email: string): Promise<UserCredentialsEntity | null> {
        const user = await UserModel.findOne({ email }).select('+password').lean();
        if (!user) {
            return null;
        }

        return UserCredentialsEntity.fromObject(user);
    }

    async getCredentialsById(id: string): Promise<UserCredentialsEntity> {
        if (!isValidObjectId(id)) {
            throw CustomError.badRequest('ID de usuario no válido');
        }

        const user = await UserModel.findById(id).select('+password').lean();
        if (!user) {
            throw CustomError.notFound('Usuario no encontrado');
        }

        return UserCredentialsEntity.fromObject(user);
    }

    async update(dto: UpdateProfileDto): Promise<UserEntity> {
        if (!isValidObjectId(dto.id)) {
            throw CustomError.badRequest('ID de usuario no válido');
        }

        const updatedUser = await UserModel.findByIdAndUpdate(
            dto.id,
            { $set: dto.values },
            { returnDocument: 'after' },
        ).lean();

        if (!updatedUser) {
            throw CustomError.notFound('Usuario no encontrado');
        }

        return UserEntity.fromObject(updatedUser);
    }

    async updateAvatar(id: string, avatarUrl: string | null): Promise<UserEntity> {
        if (!isValidObjectId(id)) {
            throw CustomError.badRequest('ID de usuario no válido');
        }

        const updatedUser = await UserModel.findByIdAndUpdate(
            id,
            avatarUrl === null ? { $unset: { avatarUrl: 1 } } : { $set: { avatarUrl } },
            {
                returnDocument: 'after',
            },
        ).lean();

        if (!updatedUser) {
            throw CustomError.notFound('Usuario no encontrado');
        }

        return UserEntity.fromObject(updatedUser);
    }

    async updatePassword(id: string, passwordHash: string): Promise<void> {
        if (!isValidObjectId(id)) {
            throw CustomError.badRequest('ID de usuario no válido');
        }

        const updatedUser = await UserModel.findByIdAndUpdate(id, {
            $set: { password: passwordHash },
        }).lean();

        if (!updatedUser) {
            throw CustomError.notFound('Usuario no encontrado');
        }
    }

    async markAsConfirmed(id: string): Promise<UserEntity> {
        if (!isValidObjectId(id)) {
            throw CustomError.badRequest('ID de usuario no válido');
        }

        const user = await UserModel.findByIdAndUpdate(
            id,
            { $set: { isConfirmed: true } },
            { returnDocument: 'after' },
        ).lean();

        if (!user) {
            throw CustomError.notFound('Usuario no encontrado');
        }

        return UserEntity.fromObject(user);
    }
}
