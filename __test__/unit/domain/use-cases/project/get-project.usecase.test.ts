import { GetProject } from '../../../../../src/domain/use-cases/project/get-project.usecase';
import { createMockProjectRepository, makeProjectEntity } from '../../../../helpers/mocks';

describe('GetProject UseCase', () => {
    it('should return project when requester is manager or collaborator', async () => {
        const projectRepo = createMockProjectRepository();
        const project = makeProjectEntity({ managerId: 'mgr-1', collaboratorIds: ['col-1'] });
        projectRepo.getById.mockResolvedValue(project);

        const useCase = new GetProject(projectRepo);

        await expect(useCase.execute('project-1', 'mgr-1')).resolves.toBe(project);
        await expect(useCase.execute('project-1', 'col-1')).resolves.toBe(project);
    });

    it('should throw notFound when requester is not a member', async () => {
        const projectRepo = createMockProjectRepository();
        projectRepo.getById.mockResolvedValue(
            makeProjectEntity({ managerId: 'mgr-1', collaboratorIds: ['col-1'] }),
        );

        await expect(
            new GetProject(projectRepo).execute('project-1', 'outsider'),
        ).rejects.toMatchObject({
            statusCode: 404,
            message: 'Proyecto no encontrado',
        });
    });
});
