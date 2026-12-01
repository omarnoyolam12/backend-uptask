import { GetMyProjects } from '../../../../../src/domain/use-cases/project/get-my-projects.usecase';
import { createMockProjectRepository, makeProjectEntity } from '../../../../helpers/mocks';

describe('GetMyProjects UseCase', () => {
    it('should return all projects for userId', async () => {
        const projectRepo = createMockProjectRepository();
        const projects = [makeProjectEntity()];
        projectRepo.getAllByUser.mockResolvedValue(projects);

        const result = await new GetMyProjects(projectRepo).execute('user-1');

        expect(result).toBe(projects);
        expect(projectRepo.getAllByUser).toHaveBeenCalledWith('user-1');
    });
});
