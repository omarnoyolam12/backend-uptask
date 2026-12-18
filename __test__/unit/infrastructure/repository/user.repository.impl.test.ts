import { jest } from '@jest/globals';
import { UserRepositoryImpl } from '../../../../src/infrastructure/repository/user.repository.impl';
import { UserDatasource } from '../../../../src/domain/datasources/user.datasource';
import { CreateUserDto, SearchUserDto, UpdateProfileDto } from '../../../../src/domain/dtos/users';
import {
    makeUserCredentialsEntity,
    makeUserEntity,
    makeUserSummaryEntity,
} from '../../../helpers/mocks';

describe('UserRepositoryImpl', () => {
    const datasource: jest.Mocked<UserDatasource> = {
        create: jest.fn(),
        getById: jest.fn(),
        findByEmail: jest.fn(),
        findByUsername: jest.fn(),
        findExact: jest.fn(),
        getSummariesByIds: jest.fn(),
        getCredentialsByEmail: jest.fn(),
        getCredentialsById: jest.fn(),
        update: jest.fn(),
        updatePassword: jest.fn(),
        markAsConfirmed: jest.fn(),
    };
    const repository = new UserRepositoryImpl(datasource);

    it('should delegate all user operations to datasource', async () => {
        const user = makeUserEntity();
        const creds = makeUserCredentialsEntity();
        const summary = makeUserSummaryEntity();

        const [, createDto] = CreateUserDto.create({
            name: 'Omar',
            username: 'omar_dev',
            password: 'Password1!',
            email: 'omar@example.com',
        });
        const [, searchDto] = SearchUserDto.create({ requesterId: 'u1', query: 'omar' });
        const [, updateDto] = UpdateProfileDto.create({ id: 'u1', values: { name: 'New' } });

        datasource.create.mockResolvedValue(user);
        datasource.getById.mockResolvedValue(user);
        datasource.findByEmail.mockResolvedValue(user);
        datasource.findByUsername.mockResolvedValue(user);
        datasource.findExact.mockResolvedValue(summary);
        datasource.getSummariesByIds.mockResolvedValue([summary]);
        datasource.getCredentialsByEmail.mockResolvedValue(creds);
        datasource.getCredentialsById.mockResolvedValue(creds);
        datasource.update.mockResolvedValue(user);
        datasource.updatePassword.mockResolvedValue(undefined);
        datasource.markAsConfirmed.mockResolvedValue(user);

        await expect(repository.create(createDto!)).resolves.toBe(user);
        await expect(repository.getById('u1')).resolves.toBe(user);
        await expect(repository.findByEmail('omar@example.com')).resolves.toBe(user);
        await expect(repository.findByUsername('omar_dev')).resolves.toBe(user);
        await expect(repository.findExact(searchDto!)).resolves.toBe(summary);
        await expect(repository.getSummariesByIds(['u1'])).resolves.toEqual([summary]);
        await expect(repository.getCredentialsByEmail('omar@example.com')).resolves.toBe(creds);
        await expect(repository.getCredentialsById('u1')).resolves.toBe(creds);
        await expect(repository.update(updateDto!)).resolves.toBe(user);
        await expect(repository.updatePassword('u1', 'hash')).resolves.toBeUndefined();
        await expect(repository.markAsConfirmed('u1')).resolves.toBe(user);
    });
});
