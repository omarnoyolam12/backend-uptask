import { Router } from 'express';

import { ProjectAccessService } from '../../../domain/services/index.js';
import {
    NoteMongoDatasourceImpl,
    ProjectMongoDatasourceImpl,
    TaskMongoDatasourceImpl,
} from '../../../infrastructure/datasource/mongo/index.js';
import {
    NoteRepositoryImpl,
    ProjectRepositoryImpl,
    TaskRepositoryImpl,
} from '../../../infrastructure/repository/index.js';
import { TasksController } from './controller.js';

export class TaskRoutes {
    static routes(): Router {
        const router = Router({ mergeParams: true });

        const taskDatasource = new TaskMongoDatasourceImpl();
        const taskRepository = new TaskRepositoryImpl(taskDatasource);

        const projectDatasource = new ProjectMongoDatasourceImpl();
        const projectRepository = new ProjectRepositoryImpl(projectDatasource);
        const projectAccessService = new ProjectAccessService(projectRepository);

        const noteDatasource = new NoteMongoDatasourceImpl();
        const noteRepository = new NoteRepositoryImpl(noteDatasource);

        const controller = new TasksController({
            taskRepository,
            projectAccessService,
            noteRepository,
        });

        router.post('/', controller.createTask);
        router.get('/', controller.getTasks);
        router.get('/:taskId', controller.getTask);
        router.put('/:taskId', controller.updateTask);
        router.patch('/:taskId/status', controller.updateTaskStatus);
        router.delete('/:taskId', controller.deleteTask);

        return router;
    }
}
