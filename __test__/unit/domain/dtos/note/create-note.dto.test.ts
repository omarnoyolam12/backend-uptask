import { CreateNoteDto } from '../../../../../src/domain/dtos/note';

describe('CreateNoteDto', () => {
    it('should create dto with trimmed values', () => {
        const [error, dto] = CreateNoteDto.create({
            projectId: ' proj-1 ',
            taskId: ' task-1 ',
            requesterId: ' req-1 ',
            content: ' Contenido de nota ',
        });

        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(CreateNoteDto);
        expect(dto).toEqual({
            projectId: 'proj-1',
            taskId: 'task-1',
            requesterId: 'req-1',
            content: 'Contenido de nota',
        });
    });

    it.each([
        [
            'missing projectId',
            { taskId: 't1', requesterId: 'r1', content: 'Nota' },
            'El ID del proyecto es requerido',
        ],
        [
            'missing taskId',
            { projectId: 'p1', requesterId: 'r1', content: 'Nota' },
            'El ID de la tarea es requerido',
        ],
        [
            'missing requesterId',
            { projectId: 'p1', taskId: 't1', content: 'Nota' },
            'El ID del usuario es requerido',
        ],
        [
            'missing content',
            { projectId: 'p1', taskId: 't1', requesterId: 'r1' },
            'El contenido de la nota es requerido',
        ],
        [
            'empty content',
            { projectId: 'p1', taskId: 't1', requesterId: 'r1', content: '   ' },
            'El contenido de la nota es requerido',
        ],
    ])('should fail for %s', (_label, input, expectedError) => {
        const [error, dto] = CreateNoteDto.create(input);
        expect(error).toBe(expectedError);
        expect(dto).toBeUndefined();
    });
});
