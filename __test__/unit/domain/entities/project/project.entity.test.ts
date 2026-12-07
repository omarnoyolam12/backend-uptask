import { Types } from 'mongoose';
import { ProjectEntity } from '../../../../../src/domain/entities/project/project.entity';
import { CustomError } from '../../../../../src/domain/errors/custom.error';

describe('ProjectEntity', () => {
    const createdAt = new Date('2026-01-01T00:00:00.000Z');
    const updatedAt = new Date('2026-01-02T00:00:00.000Z');

    it('should create entity from plain object with string IDs', () => {
        const entity = ProjectEntity.fromObject({
            id: 'proj-1',
            name: 'UpTask',
            client: 'Acme',
            description: 'Desc',
            manager: 'mgr-1',
            collaborators: ['col-1', 'col-2'],
            createdAt,
            updatedAt,
        });

        expect(entity).toBeInstanceOf(ProjectEntity);
        expect(entity).toEqual({
            id: 'proj-1',
            name: 'UpTask',
            client: 'Acme',
            description: 'Desc',
            managerId: 'mgr-1',
            collaboratorIds: ['col-1', 'col-2'],
            createdAt,
            updatedAt,
        });
    });

    it('should extract IDs from ObjectId and populated objects and default collaborators to empty array', () => {
        const _id = new Types.ObjectId();
        const managerObjId = new Types.ObjectId();
        const colObjId = new Types.ObjectId();

        const entity = ProjectEntity.fromObject({
            _id,
            name: 'UpTask',
            client: 'Acme',
            manager: managerObjId,
            collaborators: [colObjId, { _id: 'col-populated' }, { id: 'col-id' }, null],
            createdAt: createdAt.toISOString(),
            updatedAt: updatedAt.toISOString(),
        });

        expect(entity.id).toBe(_id.toString());
        expect(entity.managerId).toBe(managerObjId.toString());
        expect(entity.collaboratorIds).toEqual([colObjId.toString(), 'col-populated', 'col-id']);

        const noCollaborators = ProjectEntity.fromObject({
            id: 'p1',
            name: 'UpTask',
            client: 'Acme',
            manager: { id: 'mgr-pop' },
            createdAt,
            updatedAt,
        });
        expect(noCollaborators.managerId).toBe('mgr-pop');
        expect(noCollaborators.collaboratorIds).toEqual([]);
        expect(noCollaborators.deadline).toBeUndefined();
    });

    it('should parse optional deadline from Date or ISO string', () => {
        const deadline = new Date('2026-02-01T00:00:00.000Z');

        const fromDate = ProjectEntity.fromObject({
            id: 'proj-1',
            name: 'UpTask',
            client: 'Acme',
            deadline,
            manager: 'mgr-1',
            createdAt,
            updatedAt,
        });
        expect(fromDate.deadline).toEqual(deadline);

        const fromString = ProjectEntity.fromObject({
            id: 'proj-1',
            name: 'UpTask',
            client: 'Acme',
            deadline: deadline.toISOString(),
            manager: 'mgr-1',
            createdAt,
            updatedAt,
        });
        expect(fromString.deadline).toEqual(deadline);
    });

    it.each([
        [
            'missing id',
            { name: 'P', client: 'C', manager: 'm', createdAt, updatedAt },
            'El id es requerido',
        ],
        [
            'missing name',
            { id: 'p', client: 'C', manager: 'm', createdAt, updatedAt },
            'El nombre del proyecto es requerido',
        ],
        [
            'missing client',
            { id: 'p', name: 'P', manager: 'm', createdAt, updatedAt },
            'El cliente es requerido',
        ],
        [
            'missing manager',
            { id: 'p', name: 'P', client: 'C', createdAt, updatedAt },
            'El id del manager es requerido',
        ],
        [
            'missing createdAt',
            { id: 'p', name: 'P', client: 'C', manager: 'm', updatedAt },
            'La fecha de creación es requerida',
        ],
        [
            'missing updatedAt',
            { id: 'p', name: 'P', client: 'C', manager: 'm', createdAt },
            'La fecha de actualización es requerida',
        ],
    ])('should throw CustomError.internalServer when %s', (_label, input, expectedMessage) => {
        try {
            ProjectEntity.fromObject(input);
            throw new Error('Expected error to be thrown');
        } catch (error) {
            expect(error).toBeInstanceOf(CustomError);
            expect((error as CustomError).statusCode).toBe(500);
            expect((error as CustomError).message).toBe(expectedMessage);
        }
    });

    it('should check manager and member roles', () => {
        const entity = ProjectEntity.fromObject({
            id: 'proj-1',
            name: 'UpTask',
            client: 'Acme',
            manager: 'mgr-1',
            collaborators: ['col-1'],
            createdAt,
            updatedAt,
        });

        expect(entity.isManager('mgr-1')).toBe(true);
        expect(entity.isManager('col-1')).toBe(false);
        expect(entity.isManager('other')).toBe(false);

        expect(entity.isMember('mgr-1')).toBe(true);
        expect(entity.isMember('col-1')).toBe(true);
        expect(entity.isMember('other')).toBe(false);
    });
});
