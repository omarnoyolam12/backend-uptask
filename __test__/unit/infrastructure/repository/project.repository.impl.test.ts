import { jest } from '@jest/globals';
import { ProjectRepositoryImpl } from '../../../../src/infrastructure/repository/project.repository.impl';
import { ProjectDatasource } from '../../../../src/domain/datasources/project.datasource';
import { CreateProjectDto, UpdateProjectDto } from '../../../../src/domain/dtos/project';
import { makeProjectEntity } from '../../../helpers/mocks';

describe('ProjectRepositoryImpl', () => {
    const datasource: jest.Mocked<ProjectDatasource> = {
        create: jest.fn(),
        getAllByUser: jest.fn(),
        getById: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        addCollaborator: jest.fn(),
        removeCollaborator: jest.fn(),
    };
    const repository = new ProjectRepositoryImpl(datasource);

    it('should delegate all project operations to datasource', async () => {
        const project = makeProjectEntity();
        const [, createDto] = CreateProjectDto.create({
            managerId: 'mgr-1',
            name: 'UpTask',
            client: 'Acme',
        });
        const [, updateDto] = UpdateProjectDto.create({
            id: 'proj-1',
            requesterId: 'mgr-1',
            values: { name: 'Updated' },
        });

        datasource.create.mockResolvedValue(project);
        datasource.getAllByUser.mockResolvedValue([project]);
        datasource.getById.mockResolvedValue(project);
        datasource.update.mockResolvedValue(project);
        datasource.delete.mockResolvedValue(project);
        datasource.addCollaborator.mockResolvedValue(project);
        datasource.removeCollaborator.mockResolvedValue(project);

        await expect(repository.create(createDto!)).resolves.toBe(project);
        await expect(repository.getAllByUser('mgr-1')).resolves.toEqual([project]);
        await expect(repository.getById('proj-1')).resolves.toBe(project);
        await expect(repository.update(updateDto!)).resolves.toBe(project);
        await expect(repository.delete('proj-1')).resolves.toBe(project);
        await expect(repository.addCollaborator('proj-1', 'user-2')).resolves.toBe(project);
        await expect(repository.removeCollaborator('proj-1', 'user-2')).resolves.toBe(project);

        expect(datasource.create).toHaveBeenCalledWith(createDto);
        expect(datasource.getAllByUser).toHaveBeenCalledWith('mgr-1');
        expect(datasource.getById).toHaveBeenCalledWith('proj-1');
        expect(datasource.update).toHaveBeenCalledWith(updateDto);
        expect(datasource.delete).toHaveBeenCalledWith('proj-1');
        expect(datasource.addCollaborator).toHaveBeenCalledWith('proj-1', 'user-2');
        expect(datasource.removeCollaborator).toHaveBeenCalledWith('proj-1', 'user-2');
    });
});
