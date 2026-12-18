import { Router } from 'express';

import { PasswordHasher } from '../../../domain/adapters/index.js';
import {
    NoteMongoDatasourceImpl,
    ProjectMongoDatasourceImpl,
    TaskMongoDatasourceImpl,
    UserMongoDatasourceImpl,
} from '../../../infrastructure/datasource/mongo/index.js';
import {
    NoteRepositoryImpl,
    ProjectRepositoryImpl,
    TaskRepositoryImpl,
    UserRepositoryImpl,
} from '../../../infrastructure/repository/index.js';
import { ProjectsController } from './controller.js';

export class ProjectRoutes {
    static routes(passwordHasher: PasswordHasher): Router {
        const router = Router();

        const projectDatasource = new ProjectMongoDatasourceImpl();
        const projectRepository = new ProjectRepositoryImpl(projectDatasource);

        const userDatasource = new UserMongoDatasourceImpl();
        const userRepository = new UserRepositoryImpl(userDatasource);

        const taskDatasource = new TaskMongoDatasourceImpl();
        const taskRepository = new TaskRepositoryImpl(taskDatasource);

        const noteDatasource = new NoteMongoDatasourceImpl();
        const noteRepository = new NoteRepositoryImpl(noteDatasource);

        const controller = new ProjectsController({
            projectRepository,
            userRepository,
            taskRepository,
            noteRepository,
            passwordHasher,
        });

        router.post('/', controller.createProject);
        router.get('/', controller.getMyProjects);
        router.get('/:projectId', controller.getProject);
        router.put('/:projectId', controller.updateProject);
        router.delete('/:projectId', controller.deleteProject);

        router.get('/:projectId/collaborators', controller.getCollaborators);
        router.post('/:projectId/collaborators', controller.addCollaborator);
        router.delete('/:projectId/collaborators/:userId', controller.removeCollaborator);

        return router;
    }
}
