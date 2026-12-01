import mongoose from 'mongoose';
import {
    clearTestMongo,
    connectTestMongo,
    disconnectTestMongo,
} from '../../../../helpers/mongo-memory';
import { ProjectMongoDatasourceImpl } from '../../../../../src/infrastructure/datasource/mongo/project.datasource.impl';
import { CreateProjectDto, UpdateProjectDto } from '../../../../../src/domain/dtos/project';
import { ProjectEntity } from '../../../../../src/domain/entities/project';

describe('ProjectMongoDatasourceImpl Integration', () => {
    const datasource = new ProjectMongoDatasourceImpl();

    beforeAll(async () => {
        await connectTestMongo();
    });

    afterEach(async () => {
        await clearTestMongo();
    });

    afterAll(async () => {
        await disconnectTestMongo();
    });

    it('should create, query by user/id, update, manage collaborators, and delete project', async () => {
        const managerId = new mongoose.Types.ObjectId().toString();
        const collabId = new mongoose.Types.ObjectId().toString();
        const outsiderId = new mongoose.Types.ObjectId().toString();

        const [, createDto] = CreateProjectDto.create({
            managerId,
            name: 'UpTask Backend',
            client: 'Internal',
            description: 'Clean architecture API',
        });
        const created = await datasource.create(createDto!);

        expect(created).toBeInstanceOf(ProjectEntity);
        expect(created.name).toBe('UpTask Backend');
        expect(created.managerId).toBe(managerId);
        expect(created.collaboratorIds).toEqual([]);

        const managerProjects = await datasource.getAllByUser(managerId);
        expect(managerProjects).toHaveLength(1);

        const withCollab = await datasource.addCollaborator(created.id, collabId);
        expect(withCollab.collaboratorIds).toEqual([collabId]);

        // Adding the same collaborator again should be idempotent ($addToSet)
        const withCollabAgain = await datasource.addCollaborator(created.id, collabId);
        expect(withCollabAgain.collaboratorIds).toEqual([collabId]);

        const collabProjects = await datasource.getAllByUser(collabId);
        expect(collabProjects).toHaveLength(1);
        await expect(datasource.getAllByUser(outsiderId)).resolves.toEqual([]);

        const fetched = await datasource.getById(created.id);
        expect(fetched.id).toBe(created.id);

        const [, updateDto] = UpdateProjectDto.create({
            id: created.id,
            requesterId: managerId,
            values: { name: 'UpTask v2', client: 'Public' },
        });
        const updated = await datasource.update(updateDto!);
        expect(updated.name).toBe('UpTask v2');
        expect(updated.client).toBe('Public');

        const afterRemove = await datasource.removeCollaborator(created.id, collabId);
        expect(afterRemove.collaboratorIds).toEqual([]);

        const deleted = await datasource.delete(created.id);
        expect(deleted.id).toBe(created.id);

        await expect(datasource.getById(created.id)).rejects.toMatchObject({
            statusCode: 404,
            message: 'Proyecto no encontrado',
        });
    });

    it('should throw badRequest on invalid IDs and notFound on missing projects', async () => {
        const missingId = new mongoose.Types.ObjectId().toString();
        const validUserId = new mongoose.Types.ObjectId().toString();

        const [, badCreate] = CreateProjectDto.create({
            managerId: 'bad-id',
            name: 'P',
            client: 'C',
        });
        await expect(datasource.create(badCreate!)).rejects.toMatchObject({ statusCode: 400 });

        await expect(datasource.getAllByUser('bad-id')).rejects.toMatchObject({ statusCode: 400 });
        await expect(datasource.getById('bad-id')).rejects.toMatchObject({ statusCode: 400 });
        await expect(datasource.getById(missingId)).rejects.toMatchObject({ statusCode: 404 });

        const [, badUpdate] = UpdateProjectDto.create({
            id: 'bad-id',
            requesterId: validUserId,
            values: { name: 'X' },
        });
        await expect(datasource.update(badUpdate!)).rejects.toMatchObject({ statusCode: 400 });

        const [, missingUpdate] = UpdateProjectDto.create({
            id: missingId,
            requesterId: validUserId,
            values: { name: 'X' },
        });
        await expect(datasource.update(missingUpdate!)).rejects.toMatchObject({ statusCode: 404 });

        await expect(datasource.delete('bad-id')).rejects.toMatchObject({ statusCode: 400 });
        await expect(datasource.delete(missingId)).rejects.toMatchObject({ statusCode: 404 });

        await expect(datasource.addCollaborator('bad-id', validUserId)).rejects.toMatchObject({
            statusCode: 400,
        });
        await expect(datasource.addCollaborator(missingId, 'bad-id')).rejects.toMatchObject({
            statusCode: 400,
        });
        await expect(datasource.addCollaborator(missingId, validUserId)).rejects.toMatchObject({
            statusCode: 404,
        });

        await expect(datasource.removeCollaborator('bad-id', validUserId)).rejects.toMatchObject({
            statusCode: 400,
        });
        await expect(datasource.removeCollaborator(missingId, 'bad-id')).rejects.toMatchObject({
            statusCode: 400,
        });
        await expect(datasource.removeCollaborator(missingId, validUserId)).rejects.toMatchObject({
            statusCode: 404,
        });
    });
});
