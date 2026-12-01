import { RemoveCollaborator } from '../../../../../src/domain/use-cases/project/remove-collaborator.usecase';
import { RemoveCollaboratorDto } from '../../../../../src/domain/dtos/project/remove-collaborator.dto';
import { createMockProjectRepository, makeProjectEntity } from '../../../../helpers/mocks';

describe('RemoveCollaborator UseCase', () => {
    const [, dto] = RemoveCollaboratorDto.create({
        projectId: 'project-1',
        requesterId: 'manager-1',
        userId: 'collab-1',
    });

    it('should remove collaborator when requester is manager and user is a collaborator', async () => {
        const projectRepo = createMockProjectRepository();
        const project = makeProjectEntity({
            managerId: 'manager-1',
            collaboratorIds: ['collab-1'],
        });
        const updated = makeProjectEntity({ managerId: 'manager-1', collaboratorIds: [] });

        projectRepo.getById.mockResolvedValue(project);
        projectRepo.removeCollaborator.mockResolvedValue(updated);

        const result = await new RemoveCollaborator(projectRepo).execute(dto!);

        expect(result).toBe(updated);
        expect(projectRepo.removeCollaborator).toHaveBeenCalledWith('project-1', 'collab-1');
    });

    it('should throw notFound when requester is not a member', async () => {
        const projectRepo = createMockProjectRepository();
        projectRepo.getById.mockResolvedValue(
            makeProjectEntity({ managerId: 'other', collaboratorIds: ['collab-1'] }),
        );

        await expect(new RemoveCollaborator(projectRepo).execute(dto!)).rejects.toMatchObject({
            statusCode: 404,
            message: 'Proyecto no encontrado',
        });
    });

    it('should throw forbidden when requester is collaborator', async () => {
        const projectRepo = createMockProjectRepository();
        projectRepo.getById.mockResolvedValue(
            makeProjectEntity({ managerId: 'other', collaboratorIds: ['manager-1', 'collab-1'] }),
        );

        await expect(new RemoveCollaborator(projectRepo).execute(dto!)).rejects.toMatchObject({
            statusCode: 403,
            message: 'Solo el manager puede eliminar colaboradores',
        });
    });

    it('should throw notFound when target user is not a collaborator', async () => {
        const projectRepo = createMockProjectRepository();
        projectRepo.getById.mockResolvedValue(
            makeProjectEntity({ managerId: 'manager-1', collaboratorIds: [] }),
        );

        await expect(new RemoveCollaborator(projectRepo).execute(dto!)).rejects.toMatchObject({
            statusCode: 404,
            message: 'El usuario no es colaborador del proyecto',
        });
    });
});
