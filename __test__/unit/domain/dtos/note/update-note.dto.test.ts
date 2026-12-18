import { UpdateNoteDto } from '../../../../../src/domain/dtos/note';

describe('UpdateNoteDto', () => {
    it('should create dto with trimmed values', () => {
        const [error, dto] = UpdateNoteDto.create({
            id: ' note-1 ',
            projectId: ' proj-1 ',
            taskId: ' task-1 ',
            requesterId: ' req-1 ',
            content: ' Nota editada ',
        });

        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(UpdateNoteDto);
        expect(dto).toEqual({
            id: 'note-1',
            projectId: 'proj-1',
            taskId: 'task-1',
            requesterId: 'req-1',
            content: 'Nota editada',
        });
    });

    it.each([
        [
            'missing id',
            { projectId: 'p1', taskId: 't1', requesterId: 'r1', content: 'Nota' },
            'El ID de la nota es requerido',
        ],
        [
            'missing projectId',
            { id: 'n1', taskId: 't1', requesterId: 'r1', content: 'Nota' },
            'El ID del proyecto es requerido',
        ],
        [
            'missing taskId',
            { id: 'n1', projectId: 'p1', requesterId: 'r1', content: 'Nota' },
            'El ID de la tarea es requerido',
        ],
        [
            'missing requesterId',
            { id: 'n1', projectId: 'p1', taskId: 't1', content: 'Nota' },
            'El ID del usuario es requerido',
        ],
        [
            'missing content',
            { id: 'n1', projectId: 'p1', taskId: 't1', requesterId: 'r1' },
            'El contenido de la nota es requerido',
        ],
        [
            'empty content',
            { id: 'n1', projectId: 'p1', taskId: 't1', requesterId: 'r1', content: '  ' },
            'El contenido de la nota es requerido',
        ],
    ])('should fail for %s', (_label, input, expectedError) => {
        const [error, dto] = UpdateNoteDto.create(input);
        expect(error).toBe(expectedError);
        expect(dto).toBeUndefined();
    });
});
