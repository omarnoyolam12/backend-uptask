import mongoose from 'mongoose';
import {
    clearTestMongo,
    connectTestMongo,
    disconnectTestMongo,
} from '../../../../helpers/mongo-memory';
import { UserMongoDatasourceImpl } from '../../../../../src/infrastructure/datasource/mongo/user.datasource.impl';
import {
    CreateUserDto,
    SearchUserDto,
    UpdateProfileDto,
} from '../../../../../src/domain/dtos/users';
import {
    UserCredentialsEntity,
    UserEntity,
    UserSummaryEntity,
} from '../../../../../src/domain/entities/users';

describe('UserMongoDatasourceImpl Integration', () => {
    const datasource = new UserMongoDatasourceImpl();

    beforeAll(async () => {
        await connectTestMongo();
    });

    afterEach(async () => {
        await clearTestMongo();
    });

    afterAll(async () => {
        await disconnectTestMongo();
    });

    const createTestUser = async (overrides: Partial<Record<string, string>> = {}) => {
        const [, dto] = CreateUserDto.create({
            name: overrides.name ?? 'Omar Noyola',
            username: overrides.username ?? 'omar_dev',
            email: overrides.email ?? 'omar@example.com',
            password: overrides.password ?? 'Password1!',
        });
        return datasource.create(dto!);
    };

    it('should create user, fetch by id/email/username, and mark as confirmed', async () => {
        const created = await createTestUser();
        expect(created).toBeInstanceOf(UserEntity);
        expect(created.isConfirmed).toBe(false);

        const byId = await datasource.getById(created.id);
        expect(byId.email).toBe('omar@example.com');

        const byEmail = await datasource.findByEmail('omar@example.com');
        expect(byEmail?.id).toBe(created.id);
        await expect(datasource.findByEmail('missing@example.com')).resolves.toBeNull();

        const byUsername = await datasource.findByUsername('omar_dev');
        expect(byUsername?.id).toBe(created.id);
        await expect(datasource.findByUsername('missing_user')).resolves.toBeNull();

        const confirmed = await datasource.markAsConfirmed(created.id);
        expect(confirmed.isConfirmed).toBe(true);
    });

    it('should search exact user excluding requesterId and fetch summaries by ids', async () => {
        const user1 = await createTestUser({
            name: 'User One',
            username: 'user_one',
            email: 'one@example.com',
        });
        const user2 = await createTestUser({
            name: 'User Two',
            username: 'user_two',
            email: 'two@example.com',
        });

        const [, searchByUsername] = SearchUserDto.create({
            requesterId: user1.id,
            query: 'user_two',
        });
        const foundByUsername = await datasource.findExact(searchByUsername!);
        expect(foundByUsername).toBeInstanceOf(UserSummaryEntity);
        expect(foundByUsername.id).toBe(user2.id);

        const [, searchByEmail] = SearchUserDto.create({
            requesterId: user1.id,
            query: 'two@example.com',
        });
        const foundByEmail = await datasource.findExact(searchByEmail!);
        expect(foundByEmail.id).toBe(user2.id);

        const [, searchSelf] = SearchUserDto.create({
            requesterId: user1.id,
            query: 'user_one',
        });
        await expect(datasource.findExact(searchSelf!)).rejects.toMatchObject({
            statusCode: 404,
            message: 'Usuario no encontrado',
        });

        const summaries = await datasource.getSummariesByIds([user1.id, user2.id]);
        expect(summaries).toHaveLength(2);
        await expect(datasource.getSummariesByIds([])).resolves.toEqual([]);
    });

    it('should read credentials, update profile, and update password', async () => {
        const created = await createTestUser();

        const credsByEmail = await datasource.getCredentialsByEmail('omar@example.com');
        expect(credsByEmail).toBeInstanceOf(UserCredentialsEntity);
        expect(credsByEmail?.password).toBe('Password1!');
        await expect(datasource.getCredentialsByEmail('none@example.com')).resolves.toBeNull();

        const credsById = await datasource.getCredentialsById(created.id);
        expect(credsById.id).toBe(created.id);

        const [, updateDto] = UpdateProfileDto.create({
            id: created.id,
            values: { name: 'Omar Updated', username: 'omar_updated' },
        });
        const updated = await datasource.update(updateDto!);
        expect(updated.name).toBe('Omar Updated');
        expect(updated.username).toBe('omar_updated');

        await datasource.updatePassword(created.id, 'new-hashed-password');
        const updatedCreds = await datasource.getCredentialsById(created.id);
        expect(updatedCreds.password).toBe('new-hashed-password');
    });

    it('should throw badRequest for invalid IDs and notFound for missing valid ObjectIds', async () => {
        const missingId = new mongoose.Types.ObjectId().toString();

        await expect(datasource.getById('bad-id')).rejects.toMatchObject({ statusCode: 400 });
        await expect(datasource.getById(missingId)).rejects.toMatchObject({ statusCode: 404 });

        await expect(datasource.getSummariesByIds(['bad-id'])).rejects.toMatchObject({
            statusCode: 400,
        });

        await expect(datasource.getCredentialsById('bad-id')).rejects.toMatchObject({
            statusCode: 400,
        });
        await expect(datasource.getCredentialsById(missingId)).rejects.toMatchObject({
            statusCode: 404,
        });

        const [, badUpdate] = UpdateProfileDto.create({
            id: 'bad-id',
            values: { name: 'Name' },
        });
        await expect(datasource.update(badUpdate!)).rejects.toMatchObject({ statusCode: 400 });

        const [, missingUpdate] = UpdateProfileDto.create({
            id: missingId,
            values: { name: 'Name' },
        });
        await expect(datasource.update(missingUpdate!)).rejects.toMatchObject({ statusCode: 404 });

        await expect(datasource.updatePassword('bad-id', 'hash')).rejects.toMatchObject({
            statusCode: 400,
        });
        await expect(datasource.updatePassword(missingId, 'hash')).rejects.toMatchObject({
            statusCode: 404,
        });

        await expect(datasource.markAsConfirmed('bad-id')).rejects.toMatchObject({
            statusCode: 400,
        });
        await expect(datasource.markAsConfirmed(missingId)).rejects.toMatchObject({
            statusCode: 404,
        });
    });
});
