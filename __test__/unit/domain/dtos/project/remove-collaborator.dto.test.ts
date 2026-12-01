import { RemoveCollaboratorDto } from '../../../../../src/domain/dtos/project/remove-collaborator.dto';

describe('RemoveCollaboratorDto', () => {
    it('should create dto with trimmed IDs', () => {
        const [error, dto] = RemoveCollaboratorDto.create({
            projectId: ' proj-1 ',
            requesterId: ' req-1 ',
            userId: ' usr-1 ',
        });

        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(RemoveCollaboratorDto);
        expect(dto).toEqual({
            projectId: 'proj-1',
            requesterId: 'req-1',
            userId: 'usr-1',
        });
    });

    it.each([
        [
            'missing projectId',
            { requesterId: 'r1', userId: 'u1' },
            'El ID del proyecto es requerido',
        ],
        [
            'missing requesterId',
            { projectId: 'p1', userId: 'u1' },
            'El ID del solicitante es requerido',
        ],
        [
            'missing userId',
            { projectId: 'p1', requesterId: 'r1' },
            'El ID del usuario es requerido',
        ],
    ])('should fail for %s', (_label, input, expectedError) => {
        const [error, dto] = RemoveCollaboratorDto.create(input);
        expect(error).toBe(expectedError);
        expect(dto).toBeUndefined();
    });
});
