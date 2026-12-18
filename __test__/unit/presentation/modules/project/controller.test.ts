import { jest } from '@jest/globals';
import { Request, Response } from 'express';
import { ProjectsController } from '../../../../../src/presentation/modules/project/controller';
import {
    createMockNoteRepository,
    createMockPasswordHasher,
    createMockProjectRepository,
    createMockTaskRepository,
    createMockUserRepository,
    makeProjectEntity,
    makeUserCredentialsEntity,
    makeUserEntity,
    makeUserSummaryEntity,
} from '../../../../helpers/mocks';

const flushPromises = () => new Promise((resolve) => setImmediate(resolve));

const createMockRes = () => {
    const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
    };
    return res as unknown as Response & { status: jest.Mock; json: jest.Mock };
};

describe('ProjectsController', () => {
    const setup = () => {
        const projectRepository = createMockProjectRepository();
        const userRepository = createMockUserRepository();
        const taskRepository = createMockTaskRepository();
        const noteRepository = createMockNoteRepository();
        const passwordHasher = createMockPasswordHasher();
        const controller = new ProjectsController({
            projectRepository,
            userRepository,
            taskRepository,
            noteRepository,
            passwordHasher,
        });
        return {
            controller,
            projectRepository,
            userRepository,
            taskRepository,
            noteRepository,
            passwordHasher,
        };
    };

    it('createProject should create project and return 201', async () => {
        const { controller, projectRepository } = setup();
        const project = makeProjectEntity();
        projectRepository.create.mockResolvedValue(project);

        const req = {
            userId: 'manager-1',
            body: { name: 'UpTask', client: 'Acme', description: 'Desc' },
        } as unknown as Request;
        const res = createMockRes();

        controller.createProject(req, res);
        await flushPromises();

        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith({
            ok: true,
            status: 201,
            message: 'Proyecto creado correctamente',
            data: project,
        });
    });

    it('should return 400 when DTO validation fails across mutating endpoints', () => {
        const { controller } = setup();

        const resCreate = createMockRes();
        controller.createProject(
            { userId: 'manager-1', body: {} } as unknown as Request,
            resCreate,
        );
        expect(resCreate.status).toHaveBeenCalledWith(400);
        expect(resCreate.json).toHaveBeenCalledWith({ error: expect.any(String) });

        const resUpdate = createMockRes();
        controller.updateProject(
            {
                params: { projectId: 'project-1' },
                userId: 'manager-1',
                body: {},
            } as unknown as Request,
            resUpdate,
        );
        expect(resUpdate.status).toHaveBeenCalledWith(400);

        const resDelete = createMockRes();
        controller.deleteProject(
            {
                params: { projectId: 'project-1' },
                userId: 'manager-1',
                body: {},
            } as unknown as Request,
            resDelete,
        );
        expect(resDelete.status).toHaveBeenCalledWith(400);

        const resAdd = createMockRes();
        controller.addCollaborator(
            {
                params: { projectId: 'project-1' },
                userId: 'manager-1',
                body: {},
            } as unknown as Request,
            resAdd,
        );
        expect(resAdd.status).toHaveBeenCalledWith(400);

        const resRemove = createMockRes();
        controller.removeCollaborator(
            {
                params: { projectId: 'project-1' },
                userId: 'manager-1',
                body: {},
            } as unknown as Request,
            resRemove,
        );
        expect(resRemove.status).toHaveBeenCalledWith(400);
    });

    it('getMyProjects should return 200 with user projects', async () => {
        const { controller, projectRepository } = setup();
        const projects = [makeProjectEntity()];
        projectRepository.getAllByUser.mockResolvedValue(projects);

        const res = createMockRes();
        controller.getMyProjects({ userId: 'manager-1' } as Request, res);
        await flushPromises();

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            ok: true,
            status: 200,
            message: 'Proyectos obtenidos correctamente',
            data: projects,
        });
    });

    it('getProject should return 200 with project for member', async () => {
        const { controller, projectRepository } = setup();
        const project = makeProjectEntity({ managerId: 'manager-1' });
        projectRepository.getById.mockResolvedValue(project);

        const res = createMockRes();
        controller.getProject(
            { params: { projectId: 'project-1' }, userId: 'manager-1' } as unknown as Request,
            res,
        );
        await flushPromises();

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            ok: true,
            status: 200,
            message: 'Proyecto obtenido correctamente',
            data: project,
        });
    });

    it('updateProject should return 200 when updated by manager', async () => {
        const { controller, projectRepository } = setup();
        const project = makeProjectEntity({ managerId: 'manager-1' });
        projectRepository.getById.mockResolvedValue(project);
        projectRepository.update.mockResolvedValue(project);

        const res = createMockRes();
        controller.updateProject(
            {
                params: { projectId: 'project-1' },
                userId: 'manager-1',
                body: { name: 'New Name' },
            } as unknown as Request,
            res,
        );
        await flushPromises();

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            ok: true,
            status: 200,
            message: 'Proyecto actualizado correctamente',
            data: project,
        });
    });

    it('deleteProject should return 200 when deleted by manager with valid password', async () => {
        const { controller, projectRepository, userRepository, passwordHasher } = setup();
        const project = makeProjectEntity({ managerId: 'manager-1' });
        projectRepository.getById.mockResolvedValue(project);
        userRepository.getCredentialsById.mockResolvedValue(makeUserCredentialsEntity());
        passwordHasher.compare.mockResolvedValue(true);
        projectRepository.delete.mockResolvedValue(project);

        const res = createMockRes();
        controller.deleteProject(
            {
                params: { projectId: 'project-1' },
                userId: 'manager-1',
                body: { password: 'Password1!' },
            } as unknown as Request,
            res,
        );
        await flushPromises();

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            ok: true,
            status: 200,
            message: 'Proyecto eliminado correctamente',
            data: project,
        });
    });

    it('getCollaborators should return 200 with member summaries', async () => {
        const { controller, projectRepository, userRepository } = setup();
        const summaries = [makeUserSummaryEntity()];
        projectRepository.getById.mockResolvedValue(makeProjectEntity({ managerId: 'manager-1' }));
        userRepository.getSummariesByIds.mockResolvedValue(summaries);

        const res = createMockRes();
        controller.getCollaborators(
            { params: { projectId: 'project-1' }, userId: 'manager-1' } as unknown as Request,
            res,
        );
        await flushPromises();

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            ok: true,
            status: 200,
            message: 'Colaboradores obtenidos correctamente',
            data: summaries,
        });
    });

    it('addCollaborator should return 200 with updated project', async () => {
        const { controller, projectRepository, userRepository } = setup();
        const project = makeProjectEntity({ managerId: 'manager-1', collaboratorIds: [] });
        const updated = makeProjectEntity({ managerId: 'manager-1', collaboratorIds: ['user-2'] });

        projectRepository.getById.mockResolvedValue(project);
        userRepository.getById.mockResolvedValue(
            makeUserEntity({ id: 'user-2', isConfirmed: true }),
        );
        projectRepository.addCollaborator.mockResolvedValue(updated);

        const res = createMockRes();
        controller.addCollaborator(
            {
                params: { projectId: 'project-1' },
                userId: 'manager-1',
                body: { userId: 'user-2' },
            } as unknown as Request,
            res,
        );
        await flushPromises();

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            ok: true,
            status: 200,
            message: 'Colaborador agregado correctamente',
            data: updated,
        });
    });

    it('removeCollaborator should return 200 with updated project', async () => {
        const { controller, projectRepository } = setup();
        const project = makeProjectEntity({
            managerId: 'manager-1',
            collaboratorIds: ['collab-1'],
        });
        const updated = makeProjectEntity({ managerId: 'manager-1', collaboratorIds: [] });

        projectRepository.getById.mockResolvedValue(project);
        projectRepository.removeCollaborator.mockResolvedValue(updated);

        const res = createMockRes();
        controller.removeCollaborator(
            {
                params: { projectId: 'project-1', userId: 'collab-1' },
                userId: 'manager-1',
            } as unknown as Request,
            res,
        );
        await flushPromises();

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            ok: true,
            status: 200,
            message: 'Colaborador eliminado correctamente',
            data: updated,
        });
    });
});
