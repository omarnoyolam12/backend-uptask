import { Request, Response } from 'express';

import {
    CreateTaskDto,
    GetTasksDto,
    UpdateTaskDto,
    UpdateTaskStatusDto,
} from '../../../domain/dtos/task/index.js';
import { NoteRepository, TaskRepository } from '../../../domain/repositories/index.js';
import { ProjectAccessService } from '../../../domain/services/index.js';
import {
    CreateTask,
    DeleteTask,
    GetTask,
    GetTasks,
    UpdateTask,
    UpdateTaskStatus,
} from '../../../domain/use-cases/task/index.js';
import { handleError } from '../../helpers/index.js';

interface TasksControllerDependencies {
    taskRepository: TaskRepository;
    projectAccessService: ProjectAccessService;
    noteRepository: NoteRepository;
}

export class TasksController {
    private readonly taskRepository: TaskRepository;
    private readonly projectAccessService: ProjectAccessService;
    private readonly noteRepository: NoteRepository;

    constructor(dependencies: TasksControllerDependencies) {
        this.taskRepository = dependencies.taskRepository;
        this.projectAccessService = dependencies.projectAccessService;
        this.noteRepository = dependencies.noteRepository;
    }

    public createTask = (req: Request, res: Response) => {
        const [error, createTaskDto] = CreateTaskDto.create({
            projectId: req.params.projectId,
            requesterId: req.userId,
            ...req.body,
        });
        if (error) return handleError(res, error);

        new CreateTask(this.taskRepository, this.projectAccessService)
            .execute(createTaskDto!)
            .then((task) =>
                res.status(201).json({
                    ok: true,
                    status: 201,
                    message: 'Tarea creada correctamente',
                    data: task,
                }),
            )
            .catch((error) => handleError(res, error));
    };

    public getTasks = (req: Request, res: Response) => {
        const [error, getTasksDto] = GetTasksDto.create({
            projectId: req.params.projectId,
            requesterId: req.userId,
            status: req.query.status,
        });
        if (error) return handleError(res, error);

        new GetTasks(this.taskRepository, this.projectAccessService)
            .execute(getTasksDto!)
            .then((tasks) =>
                res.status(200).json({
                    ok: true,
                    status: 200,
                    message: 'Tareas obtenidas correctamente',
                    data: tasks,
                }),
            )
            .catch((error) => handleError(res, error));
    };

    public getTask = (req: Request, res: Response) => {
        new GetTask(this.taskRepository, this.projectAccessService)
            .execute(req.params.taskId as string, req.params.projectId as string, req.userId!)
            .then((task) =>
                res.status(200).json({
                    ok: true,
                    status: 200,
                    message: 'Tarea obtenida correctamente',
                    data: task,
                }),
            )
            .catch((error) => handleError(res, error));
    };

    public updateTask = (req: Request, res: Response) => {
        const [error, updateTaskDto] = UpdateTaskDto.create({
            id: req.params.taskId,
            projectId: req.params.projectId,
            requesterId: req.userId,
            values: req.body,
        });
        if (error) return handleError(res, error);

        new UpdateTask(this.taskRepository, this.projectAccessService)
            .execute(updateTaskDto!)
            .then((task) =>
                res.status(200).json({
                    ok: true,
                    status: 200,
                    message: 'Tarea actualizada correctamente',
                    data: task,
                }),
            )
            .catch((error) => handleError(res, error));
    };

    public updateTaskStatus = (req: Request, res: Response) => {
        const [error, updateTaskStatusDto] = UpdateTaskStatusDto.create({
            id: req.params.taskId,
            projectId: req.params.projectId,
            requesterId: req.userId,
            ...req.body,
        });
        if (error) return handleError(res, error);

        new UpdateTaskStatus(this.taskRepository, this.projectAccessService)
            .execute(updateTaskStatusDto!)
            .then((task) =>
                res.status(200).json({
                    ok: true,
                    status: 200,
                    message: 'Estado de tarea actualizado correctamente',
                    data: task,
                }),
            )
            .catch((error) => handleError(res, error));
    };

    public deleteTask = (req: Request, res: Response) => {
        new DeleteTask(this.taskRepository, this.projectAccessService, this.noteRepository)
            .execute(req.params.taskId as string, req.params.projectId as string, req.userId!)
            .then((task) =>
                res.status(200).json({
                    ok: true,
                    status: 200,
                    message: 'Tarea eliminada correctamente',
                    data: task,
                }),
            )
            .catch((error) => handleError(res, error));
    };
}
