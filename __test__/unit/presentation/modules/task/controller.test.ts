import { jest } from '@jest/globals';
import { Request, Response } from 'express';
import { TaskStatus } from '../../../../../src/domain/entities/task';
import { ProjectAccessService } from '../../../../../src/domain/services';
import { TasksController } from '../../../../../src/presentation/modules/task/controller';
import {
    createMockNoteRepository,
    createMockProjectRepository,
    createMockTaskRepository,
    makeProjectEntity,
    makeTaskEntity,
} from '../../../../helpers/mocks';

const flushPromises = () => new Promise((resolve) => setImmediate(resolve));

const createMockRes = () => {
    const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
    };
    return res as unknown as Response & { status: jest.Mock; json: jest.Mock };
};

describe('TasksController', () => {
    const setup = () => {
        const taskRepository = createMockTaskRepository();
        const projectRepository = createMockProjectRepository();
        const projectAccessService = new ProjectAccessService(projectRepository);
        const noteRepository = createMockNoteRepository();

        const controller = new TasksController({
            taskRepository,
            projectAccessService,
            noteRepository,
        });

        return {
            controller,
            taskRepository,
            projectRepository,
            noteRepository,
        };
    };

    it('createTask should create task and return 201', async () => {
        const { controller, taskRepository, projectRepository } = setup();
        const task = makeTaskEntity();
        projectRepository.getById.mockResolvedValue(makeProjectEntity());
        taskRepository.create.mockResolvedValue(task);

        const req = {
            params: { projectId: 'project-1' },
            userId: 'manager-1',
            body: { name: 'Diseñar API', description: 'Definir endpoints' },
        } as unknown as Request;
        const res = createMockRes();

        controller.createTask(req, res);
        await flushPromises();

        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith({
            ok: true,
            status: 201,
            message: 'Tarea creada correctamente',
            data: task,
        });
    });

    it('getTasks should return tasks and return 200', async () => {
        const { controller, taskRepository, projectRepository } = setup();
        const tasks = [makeTaskEntity()];
        projectRepository.getById.mockResolvedValue(makeProjectEntity());
        taskRepository.getByProject.mockResolvedValue(tasks);

        const req = {
            params: { projectId: 'project-1' },
            userId: 'collab-1',
            query: { status: TaskStatus.PENDING },
        } as unknown as Request;
        const res = createMockRes();

        controller.getTasks(req, res);
        await flushPromises();

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            ok: true,
            status: 200,
            message: 'Tareas obtenidas correctamente',
            data: tasks,
        });
    });

    it('getTask should return task and return 200', async () => {
        const { controller, taskRepository, projectRepository } = setup();
        const task = makeTaskEntity();
        projectRepository.getById.mockResolvedValue(makeProjectEntity());
        taskRepository.getById.mockResolvedValue(task);

        const req = {
            params: { projectId: 'project-1', taskId: 'task-1' },
            userId: 'collab-1',
        } as unknown as Request;
        const res = createMockRes();

        controller.getTask(req, res);
        await flushPromises();

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            ok: true,
            status: 200,
            message: 'Tarea obtenida correctamente',
            data: task,
        });
    });

    it('updateTask should update task and return 200', async () => {
        const { controller, taskRepository, projectRepository } = setup();
        const task = makeTaskEntity({ name: 'Actualizada' });
        projectRepository.getById.mockResolvedValue(makeProjectEntity());
        taskRepository.update.mockResolvedValue(task);

        const req = {
            params: { projectId: 'project-1', taskId: 'task-1' },
            userId: 'manager-1',
            body: { name: 'Actualizada' },
        } as unknown as Request;
        const res = createMockRes();

        controller.updateTask(req, res);
        await flushPromises();

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            ok: true,
            status: 200,
            message: 'Tarea actualizada correctamente',
            data: task,
        });
    });

    it('updateTaskStatus should update task status and return 200', async () => {
        const { controller, taskRepository, projectRepository } = setup();
        const task = makeTaskEntity({ status: TaskStatus.COMPLETED });
        projectRepository.getById.mockResolvedValue(makeProjectEntity());
        taskRepository.updateStatus.mockResolvedValue(task);

        const req = {
            params: { projectId: 'project-1', taskId: 'task-1' },
            userId: 'collab-1',
            body: { status: TaskStatus.COMPLETED },
        } as unknown as Request;
        const res = createMockRes();

        controller.updateTaskStatus(req, res);
        await flushPromises();

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            ok: true,
            status: 200,
            message: 'Estado de tarea actualizado correctamente',
            data: task,
        });
    });

    it('deleteTask should delete task and return 200', async () => {
        const { controller, taskRepository, projectRepository, noteRepository } = setup();
        const task = makeTaskEntity();
        projectRepository.getById.mockResolvedValue(makeProjectEntity());
        noteRepository.deleteByTask.mockResolvedValue(undefined);
        taskRepository.delete.mockResolvedValue(task);

        const req = {
            params: { projectId: 'project-1', taskId: 'task-1' },
            userId: 'manager-1',
        } as unknown as Request;
        const res = createMockRes();

        controller.deleteTask(req, res);
        await flushPromises();

        expect(noteRepository.deleteByTask).toHaveBeenCalledWith('task-1');
        expect(taskRepository.delete).toHaveBeenCalledWith('task-1');
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            ok: true,
            status: 200,
            message: 'Tarea eliminada correctamente',
            data: task,
        });
    });

    it('should return 400 when DTO validation fails across endpoints', () => {
        const { controller } = setup();

        const resCreate = createMockRes();
        controller.createTask(
            {
                params: { projectId: 'project-1' },
                userId: 'manager-1',
                body: {},
            } as unknown as Request,
            resCreate,
        );
        expect(resCreate.status).toHaveBeenCalledWith(400);

        const resGetTasks = createMockRes();
        controller.getTasks(
            {
                params: { projectId: 'project-1' },
                userId: 'manager-1',
                query: { status: 'invalid' },
            } as unknown as Request,
            resGetTasks,
        );
        expect(resGetTasks.status).toHaveBeenCalledWith(400);

        const resUpdate = createMockRes();
        controller.updateTask(
            {
                params: { projectId: 'project-1', taskId: 'task-1' },
                userId: 'manager-1',
                body: {},
            } as unknown as Request,
            resUpdate,
        );
        expect(resUpdate.status).toHaveBeenCalledWith(400);

        const resStatus = createMockRes();
        controller.updateTaskStatus(
            {
                params: { projectId: 'project-1', taskId: 'task-1' },
                userId: 'collab-1',
                body: { status: 'invalid' },
            } as unknown as Request,
            resStatus,
        );
        expect(resStatus.status).toHaveBeenCalledWith(400);
    });
});
