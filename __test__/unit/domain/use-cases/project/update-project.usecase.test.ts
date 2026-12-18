import { UpdateProject } from '../../../../../src/domain/use-cases/project/update-project.usecase';
import { UpdateProjectDto } from '../../../../../src/domain/dtos/project/update-project.dto';
import { createMockProjectRepository, makeProjectEntity } from '../../../../helpers/mocks';

describe('UpdateProject UseCase', () => {
    const [, dto] = UpdateProjectDto.create({
        id: 'project-1',
        requesterId: 'manager-1',
        values: { name: 'Updated Name' },
    });

    it('should update project when requester is manager', async () => {
        const projectRepo = createMockProjectRepository();
        const existing = makeProjectEntity({ managerId: 'manager-1' });
        const updated = makeProjectEntity({ managerId: 'manager-1', name: 'Updated Name' });

        projectRepo.getById.mockResolvedValue(existing);
        projectRepo.update.mockResolvedValue(updated);

        const result = await new UpdateProject(projectRepo).execute(dto!);

        expect(result).toBe(updated);
        expect(projectRepo.update).toHaveBeenCalledWith(dto);
    });

    it('should throw notFound when requester is not a member', async () => {
        const projectRepo = createMockProjectRepository();
        projectRepo.getById.mockResolvedValue(
            makeProjectEntity({ managerId: 'other', collaboratorIds: ['collab-1'] }),
        );

        await expect(new UpdateProject(projectRepo).execute(dto!)).rejects.toMatchObject({
            statusCode: 404,
            message: 'Proyecto no encontrado',
        });
    });

    it('should throw forbidden when requester is collaborator', async () => {
        const projectRepo = createMockProjectRepository();
        projectRepo.getById.mockResolvedValue(
            makeProjectEntity({ managerId: 'other', collaboratorIds: ['manager-1'] }),
        );

        await expect(new UpdateProject(projectRepo).execute(dto!)).rejects.toMatchObject({
            statusCode: 403,
            message: 'Solo el manager puede editar el proyecto',
        });
    });
});
