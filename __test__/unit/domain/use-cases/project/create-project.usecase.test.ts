import { CreateProject } from '../../../../../src/domain/use-cases/project/create-project.usecase';
import { CreateProjectDto } from '../../../../../src/domain/dtos/project/create-project.dto';
import { createMockProjectRepository, makeProjectEntity } from '../../../../helpers/mocks';

describe('CreateProject UseCase', () => {
    it('should delegate project creation to repository', async () => {
        const projectRepo = createMockProjectRepository();
        const expected = makeProjectEntity();
        projectRepo.create.mockResolvedValue(expected);
        const [, dto] = CreateProjectDto.create({
            managerId: 'manager-1',
            name: 'UpTask',
            client: 'Acme',
        });

        const result = await new CreateProject(projectRepo).execute(dto!);

        expect(result).toBe(expected);
        expect(projectRepo.create).toHaveBeenCalledWith(dto);
    });
});
