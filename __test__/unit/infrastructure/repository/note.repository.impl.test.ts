import { jest } from '@jest/globals';
import { NoteDatasource } from '../../../../src/domain/datasources/note.datasource';
import { CreateNoteDto, UpdateNoteDto } from '../../../../src/domain/dtos/note';
import { NoteRepositoryImpl } from '../../../../src/infrastructure/repository/note.repository.impl';
import { makeNoteEntity } from '../../../helpers/mocks';

describe('NoteRepositoryImpl', () => {
    const createMockDatasource = (): jest.Mocked<NoteDatasource> => ({
        create: jest.fn(),
        getByTask: jest.fn(),
        getById: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        deleteByTask: jest.fn(),
        deleteByProject: jest.fn(),
    });

    it('should delegate all calls to NoteDatasource', async () => {
        const datasource = createMockDatasource();
        const repository = new NoteRepositoryImpl(datasource);
        const note = makeNoteEntity();

        datasource.create.mockResolvedValue(note);
        datasource.getByTask.mockResolvedValue([note]);
        datasource.getById.mockResolvedValue(note);
        datasource.update.mockResolvedValue(note);
        datasource.delete.mockResolvedValue(note);
        datasource.deleteByTask.mockResolvedValue(undefined);
        datasource.deleteByProject.mockResolvedValue(undefined);

        const [, createDto] = CreateNoteDto.create({
            projectId: 'project-1',
            taskId: 'task-1',
            requesterId: 'manager-1',
            content: 'Nota 1',
        });
        const [, updateDto] = UpdateNoteDto.create({
            id: 'note-1',
            projectId: 'project-1',
            taskId: 'task-1',
            requesterId: 'manager-1',
            content: 'Nota 1 editada',
        });

        await expect(repository.create(createDto!)).resolves.toBe(note);
        expect(datasource.create).toHaveBeenCalledWith(createDto);

        await expect(repository.getByTask('task-1')).resolves.toEqual([note]);
        expect(datasource.getByTask).toHaveBeenCalledWith('task-1');

        await expect(repository.getById('note-1')).resolves.toBe(note);
        expect(datasource.getById).toHaveBeenCalledWith('note-1');

        await expect(repository.update(updateDto!)).resolves.toBe(note);
        expect(datasource.update).toHaveBeenCalledWith(updateDto);

        await expect(repository.delete('note-1')).resolves.toBe(note);
        expect(datasource.delete).toHaveBeenCalledWith('note-1');

        await expect(repository.deleteByTask('task-1')).resolves.toBeUndefined();
        expect(datasource.deleteByTask).toHaveBeenCalledWith('task-1');

        await expect(repository.deleteByProject('project-1')).resolves.toBeUndefined();
        expect(datasource.deleteByProject).toHaveBeenCalledWith('project-1');
    });
});
