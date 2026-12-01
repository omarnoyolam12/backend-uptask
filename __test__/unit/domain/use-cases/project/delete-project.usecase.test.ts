import { DeleteProject } from '../../../../../src/domain/use-cases/project/delete-project.usecase';
import { DeleteProjectDto } from '../../../../../src/domain/dtos/project/delete-project.dto';
import {
    createMockPasswordHasher,
    createMockProjectRepository,
    createMockUserRepository,
    makeProjectEntity,
    makeUserCredentialsEntity,
} from '../../../../helpers/mocks';

describe('DeleteProject UseCase', () => {
    const [, dto] = DeleteProjectDto.create({
        id: 'project-1',
        requesterId: 'manager-1',
        password: 'Password1!',
    });

    it('should delete project when requester is manager and password is valid', async () => {
        const projectRepo = createMockProjectRepository();
        const userRepo = createMockUserRepository();
        const hasher = createMockPasswordHasher();
        const project = makeProjectEntity({ managerId: 'manager-1' });

        projectRepo.getById.mockResolvedValue(project);
        userRepo.getCredentialsById.mockResolvedValue(
            makeUserCredentialsEntity({ id: 'manager-1', password: 'hash' }),
        );
        hasher.compare.mockResolvedValue(true);
        projectRepo.delete.mockResolvedValue(project);

        const result = await new DeleteProject(projectRepo, userRepo, hasher).execute(dto!);

        expect(result).toBe(project);
        expect(hasher.compare).toHaveBeenCalledWith('Password1!', 'hash');
        expect(projectRepo.delete).toHaveBeenCalledWith('project-1');
    });

    it('should throw notFound when requester is not part of the project', async () => {
        const projectRepo = createMockProjectRepository();
        projectRepo.getById.mockResolvedValue(
            makeProjectEntity({ managerId: 'other', collaboratorIds: ['c1'] }),
        );

        await expect(
            new DeleteProject(
                projectRepo,
                createMockUserRepository(),
                createMockPasswordHasher(),
            ).execute(dto!),
        ).rejects.toMatchObject({ statusCode: 404, message: 'Proyecto no encontrado' });
    });

    it('should throw forbidden when requester is collaborator', async () => {
        const projectRepo = createMockProjectRepository();
        projectRepo.getById.mockResolvedValue(
            makeProjectEntity({ managerId: 'other', collaboratorIds: ['manager-1'] }),
        );

        await expect(
            new DeleteProject(
                projectRepo,
                createMockUserRepository(),
                createMockPasswordHasher(),
            ).execute(dto!),
        ).rejects.toMatchObject({
            statusCode: 403,
            message: 'Solo el manager puede eliminar el proyecto',
        });
    });

    it('should throw forbidden when password is incorrect', async () => {
        const projectRepo = createMockProjectRepository();
        const userRepo = createMockUserRepository();
        const hasher = createMockPasswordHasher();

        projectRepo.getById.mockResolvedValue(makeProjectEntity({ managerId: 'manager-1' }));
        userRepo.getCredentialsById.mockResolvedValue(makeUserCredentialsEntity());
        hasher.compare.mockResolvedValue(false);

        await expect(
            new DeleteProject(projectRepo, userRepo, hasher).execute(dto!),
        ).rejects.toMatchObject({ statusCode: 403, message: 'Contraseña incorrecta' });
    });
});
