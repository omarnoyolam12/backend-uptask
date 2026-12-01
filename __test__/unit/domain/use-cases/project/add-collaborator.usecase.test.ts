import { AddCollaborator } from '../../../../../src/domain/use-cases/project/add-collaborator.usecase';
import { AddCollaboratorDto } from '../../../../../src/domain/dtos/project/add-collaborator.dto';
import {
    createMockProjectRepository,
    createMockUserRepository,
    makeProjectEntity,
    makeUserEntity,
} from '../../../../helpers/mocks';

describe('AddCollaborator UseCase', () => {
    const [, dto] = AddCollaboratorDto.create({
        projectId: 'project-1',
        requesterId: 'manager-1',
        userId: 'new-user',
    });

    it('should add confirmed user as collaborator when requester is manager', async () => {
        const projectRepo = createMockProjectRepository();
        const userRepo = createMockUserRepository();
        const project = makeProjectEntity({ managerId: 'manager-1', collaboratorIds: [] });
        const updated = makeProjectEntity({
            managerId: 'manager-1',
            collaboratorIds: ['new-user'],
        });

        projectRepo.getById.mockResolvedValue(project);
        userRepo.getById.mockResolvedValue(makeUserEntity({ id: 'new-user', isConfirmed: true }));
        projectRepo.addCollaborator.mockResolvedValue(updated);

        const result = await new AddCollaborator(projectRepo, userRepo).execute(dto!);

        expect(result).toBe(updated);
        expect(projectRepo.addCollaborator).toHaveBeenCalledWith('project-1', 'new-user');
    });

    it('should throw notFound when requester is neither manager nor collaborator', async () => {
        const projectRepo = createMockProjectRepository();
        projectRepo.getById.mockResolvedValue(
            makeProjectEntity({ managerId: 'other', collaboratorIds: ['collab-1'] }),
        );

        await expect(
            new AddCollaborator(projectRepo, createMockUserRepository()).execute(dto!),
        ).rejects.toMatchObject({ statusCode: 404, message: 'Proyecto no encontrado' });
    });

    it('should throw forbidden when requester is a collaborator (not manager)', async () => {
        const projectRepo = createMockProjectRepository();
        projectRepo.getById.mockResolvedValue(
            makeProjectEntity({ managerId: 'other', collaboratorIds: ['manager-1'] }),
        );

        await expect(
            new AddCollaborator(projectRepo, createMockUserRepository()).execute(dto!),
        ).rejects.toMatchObject({
            statusCode: 403,
            message: 'Solo el manager puede agregar colaboradores',
        });
    });

    it('should throw badRequest when trying to add the manager as collaborator', async () => {
        const projectRepo = createMockProjectRepository();
        projectRepo.getById.mockResolvedValue(makeProjectEntity({ managerId: 'manager-1' }));
        const [, selfDto] = AddCollaboratorDto.create({
            projectId: 'project-1',
            requesterId: 'manager-1',
            userId: 'manager-1',
        });

        await expect(
            new AddCollaborator(projectRepo, createMockUserRepository()).execute(selfDto!),
        ).rejects.toMatchObject({
            statusCode: 400,
            message: 'El manager ya forma parte del proyecto',
        });
    });

    it('should throw badRequest when user is already a collaborator', async () => {
        const projectRepo = createMockProjectRepository();
        projectRepo.getById.mockResolvedValue(
            makeProjectEntity({ managerId: 'manager-1', collaboratorIds: ['new-user'] }),
        );

        await expect(
            new AddCollaborator(projectRepo, createMockUserRepository()).execute(dto!),
        ).rejects.toMatchObject({
            statusCode: 400,
            message: 'El usuario ya es colaborador del proyecto',
        });
    });

    it('should throw badRequest when target user is not confirmed', async () => {
        const projectRepo = createMockProjectRepository();
        const userRepo = createMockUserRepository();
        projectRepo.getById.mockResolvedValue(makeProjectEntity({ managerId: 'manager-1' }));
        userRepo.getById.mockResolvedValue(makeUserEntity({ id: 'new-user', isConfirmed: false }));

        await expect(
            new AddCollaborator(projectRepo, userRepo).execute(dto!),
        ).rejects.toMatchObject({
            statusCode: 400,
            message: 'El usuario no ha confirmado su cuenta',
        });
    });
});
