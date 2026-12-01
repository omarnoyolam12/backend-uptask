import { GetCollaborators } from '../../../../../src/domain/use-cases/project/get-collaborators.usecase';
import {
    createMockProjectRepository,
    createMockUserRepository,
    makeProjectEntity,
    makeUserSummaryEntity,
} from '../../../../helpers/mocks';

describe('GetCollaborators UseCase', () => {
    it('should return member summaries (manager + collaborators) for a project member', async () => {
        const projectRepo = createMockProjectRepository();
        const userRepo = createMockUserRepository();
        const project = makeProjectEntity({
            managerId: 'manager-1',
            collaboratorIds: ['collab-1', 'collab-2'],
        });
        const summaries = [
            makeUserSummaryEntity({ id: 'manager-1' }),
            makeUserSummaryEntity({ id: 'collab-1' }),
            makeUserSummaryEntity({ id: 'collab-2' }),
        ];

        projectRepo.getById.mockResolvedValue(project);
        userRepo.getSummariesByIds.mockResolvedValue(summaries);

        const result = await new GetCollaborators(projectRepo, userRepo).execute(
            'project-1',
            'collab-1',
        );

        expect(result).toEqual(summaries);
        expect(userRepo.getSummariesByIds).toHaveBeenCalledWith([
            'manager-1',
            'collab-1',
            'collab-2',
        ]);
    });

    it('should throw notFound when requester is not a project member', async () => {
        const projectRepo = createMockProjectRepository();
        projectRepo.getById.mockResolvedValue(
            makeProjectEntity({ managerId: 'manager-1', collaboratorIds: ['collab-1'] }),
        );

        await expect(
            new GetCollaborators(projectRepo, createMockUserRepository()).execute(
                'project-1',
                'outsider',
            ),
        ).rejects.toMatchObject({ statusCode: 404, message: 'Proyecto no encontrado' });
    });
});
