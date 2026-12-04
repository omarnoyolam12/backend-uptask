import { CreateProjectDto } from '../../../../../src/domain/dtos/project/create-project.dto';

describe('CreateProjectDto', () => {
    it('should create dto with trimmed fields and optional description', () => {
        const [error, dto] = CreateProjectDto.create({
            managerId: ' mgr-1 ',
            name: ' UpTask App ',
            client: ' Acme Corp ',
            description: ' Project description ',
        });

        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(CreateProjectDto);
        expect(dto).toEqual({
            managerId: 'mgr-1',
            name: 'UpTask App',
            client: 'Acme Corp',
            description: 'Project description',
        });

        const [errNoDesc, dtoNoDesc] = CreateProjectDto.create({
            managerId: 'mgr-1',
            name: 'UpTask',
            client: 'Acme',
        });
        expect(errNoDesc).toBeUndefined();
        expect(dtoNoDesc?.description).toBeUndefined();
        expect(dtoNoDesc?.deadline).toBeUndefined();
    });

    it('should accept optional deadline as Date or valid date string', () => {
        const deadline = new Date('2026-12-31T00:00:00.000Z');

        const [errDate, dtoDate] = CreateProjectDto.create({
            managerId: 'mgr-1',
            name: 'UpTask',
            client: 'Acme',
            deadline,
        });
        expect(errDate).toBeUndefined();
        expect(dtoDate?.deadline).toEqual(deadline);

        const [errStr, dtoStr] = CreateProjectDto.create({
            managerId: 'mgr-1',
            name: 'UpTask',
            client: 'Acme',
            deadline: deadline.toISOString(),
        });
        expect(errStr).toBeUndefined();
        expect(dtoStr?.deadline).toEqual(deadline);
    });

    it.each([
        ['missing managerId', { name: 'P', client: 'C' }, 'El ID del manager es requerido'],
        ['missing name', { managerId: 'm1', client: 'C' }, 'El nombre del proyecto es requerido'],
        [
            'empty name',
            { managerId: 'm1', name: '  ', client: 'C' },
            'El nombre del proyecto es requerido',
        ],
        ['missing client', { managerId: 'm1', name: 'P' }, 'El cliente es requerido'],
        [
            'invalid description type',
            { managerId: 'm1', name: 'P', client: 'C', description: 123 },
            'La descripción debe ser un texto válido',
        ],
        [
            'invalid deadline string',
            { managerId: 'm1', name: 'P', client: 'C', deadline: 'not-a-date' },
            'La fecha límite debe ser una fecha válida',
        ],
        [
            'invalid deadline type',
            { managerId: 'm1', name: 'P', client: 'C', deadline: 123 },
            'La fecha límite debe ser una fecha válida',
        ],
    ])('should fail for %s', (_label, input, expectedError) => {
        const [error, dto] = CreateProjectDto.create(input);
        expect(error).toBe(expectedError);
        expect(dto).toBeUndefined();
    });
});
