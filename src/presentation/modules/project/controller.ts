import { Request, Response } from 'express';

import { PasswordHasher } from '../../../domain/adapters/index.js';
import {
    AddCollaboratorDto,
    CreateProjectDto,
    DeleteProjectDto,
    RemoveCollaboratorDto,
    UpdateProjectDto,
} from '../../../domain/dtos/project/index.js';
import {
    NoteRepository,
    ProjectRepository,
    TaskRepository,
    UserRepository,
} from '../../../domain/repositories/index.js';
import {
    AddCollaborator,
    CreateProject,
    DeleteProject,
    GetCollaborators,
    GetMyProjects,
    GetProject,
    RemoveCollaborator,
    UpdateProject,
} from '../../../domain/use-cases/project/index.js';
import { handleError } from '../../helpers/index.js';

interface ProjectsControllerDependencies {
    projectRepository: ProjectRepository;
    userRepository: UserRepository;
    taskRepository: TaskRepository;
    noteRepository: NoteRepository;
    passwordHasher: PasswordHasher;
}

export class ProjectsController {
    private readonly projectRepository: ProjectRepository;
    private readonly userRepository: UserRepository;
    private readonly taskRepository: TaskRepository;
    private readonly noteRepository: NoteRepository;
    private readonly passwordHasher: PasswordHasher;

    constructor(dependencies: ProjectsControllerDependencies) {
        this.projectRepository = dependencies.projectRepository;
        this.userRepository = dependencies.userRepository;
        this.taskRepository = dependencies.taskRepository;
        this.noteRepository = dependencies.noteRepository;
        this.passwordHasher = dependencies.passwordHasher;
    }

    public createProject = (req: Request, res: Response) => {
        const [error, createProjectDto] = CreateProjectDto.create({
            managerId: req.userId,
            ...req.body,
        });
        if (error) return handleError(res, error);

        new CreateProject(this.projectRepository)
            .execute(createProjectDto!)
            .then((project) =>
                res.status(201).json({
                    ok: true,
                    status: 201,
                    message: 'Proyecto creado correctamente',
                    data: project,
                }),
            )
            .catch((error) => handleError(res, error));
    };

    public getMyProjects = (req: Request, res: Response) => {
        new GetMyProjects(this.projectRepository)
            .execute(req.userId!)
            .then((projects) =>
                res.status(200).json({
                    ok: true,
                    status: 200,
                    message: 'Proyectos obtenidos correctamente',
                    data: projects,
                }),
            )
            .catch((error) => handleError(res, error));
    };

    public getProject = (req: Request, res: Response) => {
        new GetProject(this.projectRepository)
            .execute(req.params.projectId as string, req.userId!)
            .then((project) =>
                res.status(200).json({
                    ok: true,
                    status: 200,
                    message: 'Proyecto obtenido correctamente',
                    data: project,
                }),
            )
            .catch((error) => handleError(res, error));
    };

    public updateProject = (req: Request, res: Response) => {
        const [error, updateProjectDto] = UpdateProjectDto.create({
            id: req.params.projectId,
            requesterId: req.userId,
            values: req.body,
        });
        if (error) return handleError(res, error);

        new UpdateProject(this.projectRepository)
            .execute(updateProjectDto!)
            .then((project) =>
                res.status(200).json({
                    ok: true,
                    status: 200,
                    message: 'Proyecto actualizado correctamente',
                    data: project,
                }),
            )
            .catch((error) => handleError(res, error));
    };

    public deleteProject = (req: Request, res: Response) => {
        const [error, deleteProjectDto] = DeleteProjectDto.create({
            id: req.params.projectId,
            requesterId: req.userId,
            ...req.body,
        });
        if (error) return handleError(res, error);

        new DeleteProject(
            this.projectRepository,
            this.userRepository,
            this.passwordHasher,
            this.taskRepository,
            this.noteRepository,
        )
            .execute(deleteProjectDto!)
            .then((project) =>
                res.status(200).json({
                    ok: true,
                    status: 200,
                    message: 'Proyecto eliminado correctamente',
                    data: project,
                }),
            )
            .catch((error) => handleError(res, error));
    };

    public getCollaborators = (req: Request, res: Response) => {
        new GetCollaborators(this.projectRepository, this.userRepository)
            .execute(req.params.projectId as string, req.userId!)
            .then((collaborators) =>
                res.status(200).json({
                    ok: true,
                    status: 200,
                    message: 'Colaboradores obtenidos correctamente',
                    data: collaborators,
                }),
            )
            .catch((error) => handleError(res, error));
    };

    public addCollaborator = (req: Request, res: Response) => {
        const [error, addCollaboratorDto] = AddCollaboratorDto.create({
            projectId: req.params.projectId,
            requesterId: req.userId,
            ...req.body,
        });
        if (error) return handleError(res, error);

        new AddCollaborator(this.projectRepository, this.userRepository)
            .execute(addCollaboratorDto!)
            .then((project) =>
                res.status(200).json({
                    ok: true,
                    status: 200,
                    message: 'Colaborador agregado correctamente',
                    data: project,
                }),
            )
            .catch((error) => handleError(res, error));
    };

    public removeCollaborator = (req: Request, res: Response) => {
        const [error, removeCollaboratorDto] = RemoveCollaboratorDto.create({
            projectId: req.params.projectId,
            requesterId: req.userId,
            userId: req.params.userId ?? req.body?.userId,
        });
        if (error) return handleError(res, error);

        new RemoveCollaborator(this.projectRepository)
            .execute(removeCollaboratorDto!)
            .then((project) =>
                res.status(200).json({
                    ok: true,
                    status: 200,
                    message: 'Colaborador eliminado correctamente',
                    data: project,
                }),
            )
            .catch((error) => handleError(res, error));
    };
}
