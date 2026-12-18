import { DeleteNoteDto } from '../../../../../src/domain/dtos/note';

describe('DeleteNoteDto', () => {
    it('should create dto with trimmed values', () => {
        const [error, dto] = DeleteNoteDto.create({
            id: ' note-1 ',
            projectId: ' proj-1 ',
            taskId: ' task-1 ',
            requesterId: ' req-1 ',
        });

        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(DeleteNoteDto);
        expect(dto).toEqual({
            id: 'note-1',
            projectId: 'proj-1',
            taskId: 'task-1',
            requesterId: 'req-1',
        });
    });

    it.each([
        [
            'missing id',
            { projectId: 'p1', taskId: 't1', requesterId: 'r1' },
            'El ID de la nota es requerido',
        ],
        [
            'empty id',
            { id: ' ', projectId: 'p1', taskId: 't1', requesterId: 'r1' },
            'El ID de la nota es requerido',
        ],
        [
            'missing projectId',
            { id: 'n1', taskId: 't1', requesterId: 'r1' },
            'El ID del proyecto es requerido',
        ],
        [
            'missing taskId',
            { id: 'n1', projectId: 'p1', requesterId: 'r1' },
            'El ID de la tarea es requerido',
        ],
        [
            'missing requesterId',
            { id: 'n1', projectId: 'p1', taskId: 't1' },
            'El ID del usuario es requerido',
        ],
    ])('should fail for %s', (_label, input, expectedError) => {
        const [error, dto] = DeleteNoteDto.create(input);
        expect(error).toBe(expectedError);
        expect(dto).toBeUndefined();
    });
});
