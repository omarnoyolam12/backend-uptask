import { jest } from '@jest/globals';
import {
    ConfirmationCodeRepository,
    NoteRepository,
    PasswordResetCodeRepository,
    ProjectRepository,
    RefreshTokenRepository,
    TaskRepository,
    UserRepository,
} from '../../src/domain/repositories';
import {
    EmailSender,
    ImageStorage,
    PasswordHasher,
    RefreshTokenGenerator,
    TokenSigner,
} from '../../src/domain/adapters';
import {
    UserEntity,
    UserCredentialsEntity,
    UserSummaryEntity,
} from '../../src/domain/entities/users';
import { ProjectEntity } from '../../src/domain/entities/project';
import { TaskEntity, TaskStatus } from '../../src/domain/entities/task';
import { NoteEntity } from '../../src/domain/entities/note';

export const createMockUserRepository = (): jest.Mocked<UserRepository> => ({
    create: jest.fn(),
    getById: jest.fn(),
    findByEmail: jest.fn(),
    findByUsername: jest.fn(),
    findExact: jest.fn(),
    getSummariesByIds: jest.fn(),
    getCredentialsByEmail: jest.fn(),
    getCredentialsById: jest.fn(),
    update: jest.fn(),
    updateAvatar: jest.fn(),
    updatePassword: jest.fn(),
    markAsConfirmed: jest.fn(),
});

export const createMockImageStorage = (): jest.Mocked<ImageStorage> => ({
    upload: jest.fn(),
    delete: jest.fn(),
});

export const createMockConfirmationCodeRepository =
    (): jest.Mocked<ConfirmationCodeRepository> => ({
        save: jest.fn(),
        findByUser: jest.fn(),
        deleteByUser: jest.fn(),
    });

export const createMockPasswordResetCodeRepository =
    (): jest.Mocked<PasswordResetCodeRepository> => ({
        save: jest.fn(),
        findByUser: jest.fn(),
        incrementAttempts: jest.fn(),
        deleteByUser: jest.fn(),
    });

export const createMockRefreshTokenRepository = (): jest.Mocked<RefreshTokenRepository> => ({
    save: jest.fn(),
    findByHash: jest.fn(),
    deleteByHash: jest.fn(),
    deleteByUser: jest.fn(),
});

export const createMockProjectRepository = (): jest.Mocked<ProjectRepository> => ({
    create: jest.fn(),
    getAllByUser: jest.fn(),
    getById: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    addCollaborator: jest.fn(),
    removeCollaborator: jest.fn(),
});

export const createMockTaskRepository = (): jest.Mocked<TaskRepository> => ({
    create: jest.fn(),
    getByProject: jest.fn(),
    getById: jest.fn(),
    update: jest.fn(),
    updateStatus: jest.fn(),
    delete: jest.fn(),
    deleteByProject: jest.fn(),
});

export const createMockNoteRepository = (): jest.Mocked<NoteRepository> => ({
    create: jest.fn(),
    getByTask: jest.fn(),
    getById: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    deleteByTask: jest.fn(),
    deleteByProject: jest.fn(),
});

export const createMockPasswordHasher = (): jest.Mocked<PasswordHasher> => ({
    hash: jest.fn(),
    compare: jest.fn(),
});

export const createMockTokenSigner = (): jest.Mocked<TokenSigner> => ({
    sign: jest.fn(),
    verify: jest.fn(),
});

export const createMockRefreshTokenGenerator = (): jest.Mocked<RefreshTokenGenerator> => ({
    generate: jest.fn(),
    hash: jest.fn(),
});

export const createMockEmailSender = (): jest.Mocked<EmailSender> => ({
    send: jest.fn(),
    sendConfirmationEmail: jest.fn(),
    sendResendConfirmationEmail: jest.fn(),
    sendPasswordResetEmail: jest.fn(),
});

export const makeUserEntity = (overrides: Partial<UserEntity> = {}): UserEntity =>
    new UserEntity({
        id: 'user-1',
        name: 'Omar Noyola',
        username: 'omar_dev',
        email: 'omar@example.com',
        isConfirmed: true,
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
        ...overrides,
    });

export const makeUserCredentialsEntity = (
    overrides: Partial<UserCredentialsEntity> = {},
): UserCredentialsEntity =>
    new UserCredentialsEntity({
        id: 'user-1',
        email: 'omar@example.com',
        password: 'hashed-password',
        isConfirmed: true,
        ...overrides,
    });

export const makeUserSummaryEntity = (
    overrides: Partial<UserSummaryEntity> = {},
): UserSummaryEntity =>
    new UserSummaryEntity({
        id: 'user-2',
        name: 'Collaborator',
        username: 'collab',
        ...overrides,
    });

export const makeProjectEntity = (overrides: Partial<ProjectEntity> = {}): ProjectEntity =>
    new ProjectEntity({
        id: 'project-1',
        name: 'UpTask',
        client: 'Acme',
        description: 'Task manager',
        managerId: 'manager-1',
        collaboratorIds: ['collab-1'],
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
        updatedAt: new Date('2026-01-02T00:00:00.000Z'),
        ...overrides,
    });

export const makeTaskEntity = (overrides: Partial<TaskEntity> = {}): TaskEntity =>
    new TaskEntity({
        id: 'task-1',
        name: 'Diseñar API',
        description: 'Definir endpoints',
        status: TaskStatus.PENDING,
        projectId: 'project-1',
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
        updatedAt: new Date('2026-01-02T00:00:00.000Z'),
        ...overrides,
    });

export const makeNoteEntity = (overrides: Partial<NoteEntity> = {}): NoteEntity =>
    new NoteEntity({
        id: 'note-1',
        content: 'Nota de prueba',
        taskId: 'task-1',
        projectId: 'project-1',
        author: makeUserSummaryEntity({ id: 'manager-1', name: 'Manager', username: 'manager' }),
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
        updatedAt: new Date('2026-01-02T00:00:00.000Z'),
        ...overrides,
    });
