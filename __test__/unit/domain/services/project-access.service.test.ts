import { ProjectAccessService } from '../../../../src/domain/services';
import { CustomError } from '../../../../src/domain/errors/custom.error';
import { createMockProjectRepository, makeProjectEntity } from '../../../helpers/mocks';

describe('ProjectAccessService', () => {
    it('getAsMember should return project for manager and collaborator', async () => {
        const projectRepository = createMockProjectRepository();
        const project = makeProjectEntity();
        projectRepository.getById.mockResolvedValue(project);

        const service = new ProjectAccessService(projectRepository);

        await expect(service.getAsMember('project-1', 'manager-1')).resolves.toBe(project);
        await expect(service.getAsMember('project-1', 'collab-1')).resolves.toBe(project);
    });

    it('getAsMember should throw 404 when user is not a member', async () => {
        const projectRepository = createMockProjectRepository();
        projectRepository.getById.mockResolvedValue(makeProjectEntity());

        const service = new ProjectAccessService(projectRepository);

        await expect(service.getAsMember('project-1', 'stranger-1')).rejects.toBeInstanceOf(
            CustomError,
        );
        await expect(service.getAsMember('project-1', 'stranger-1')).rejects.toMatchObject({
            statusCode: 404,
            message: 'Proyecto no encontrado',
        });
    });

    it('getAsManager should return project for manager and throw 403 for collaborator', async () => {
        const projectRepository = createMockProjectRepository();
        const project = makeProjectEntity();
        projectRepository.getById.mockResolvedValue(project);

        const service = new ProjectAccessService(projectRepository);

        await expect(service.getAsManager('project-1', 'manager-1')).resolves.toBe(project);
        await expect(service.getAsManager('project-1', 'collab-1')).rejects.toMatchObject({
            statusCode: 403,
            message: 'Solo el manager puede realizar esta acción',
        });
    });

    it('getAsManager should throw 404 when user is not a member', async () => {
        const projectRepository = createMockProjectRepository();
        projectRepository.getById.mockResolvedValue(makeProjectEntity());

        const service = new ProjectAccessService(projectRepository);

        await expect(service.getAsManager('project-1', 'stranger-1')).rejects.toMatchObject({
            statusCode: 404,
            message: 'Proyecto no encontrado',
        });
    });
});
