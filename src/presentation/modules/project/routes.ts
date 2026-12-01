import { Router } from 'express';

import { PasswordHasher } from '../../../domain/adapters';
import {
    ProjectMongoDatasourceImpl,
    UserMongoDatasourceImpl,
} from '../../../infrastructure/datasource/mongo';
import { ProjectRepositoryImpl, UserRepositoryImpl } from '../../../infrastructure/repository';
import { ProjectsController } from './controller';

export class ProjectRoutes {
    static routes(passwordHasher: PasswordHasher): Router {
        const router = Router();

        const projectDatasource = new ProjectMongoDatasourceImpl();
        const projectRepository = new ProjectRepositoryImpl(projectDatasource);

        const userDatasource = new UserMongoDatasourceImpl();
        const userRepository = new UserRepositoryImpl(userDatasource);

        const controller = new ProjectsController({
            projectRepository,
            userRepository,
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
