import { Router } from 'express';

import { NoteRepository } from '../../../domain/repositories';
import { ProjectAccessService } from '../../../domain/services';
import {
    ProjectMongoDatasourceImpl,
    TaskMongoDatasourceImpl,
} from '../../../infrastructure/datasource/mongo';
import { ProjectRepositoryImpl, TaskRepositoryImpl } from '../../../infrastructure/repository';
import { TasksController } from './controller';

export class TaskRoutes {
    static routes(): Router {
        const router = Router({ mergeParams: true });

        const taskDatasource = new TaskMongoDatasourceImpl();
        const taskRepository = new TaskRepositoryImpl(taskDatasource);

        const projectDatasource = new ProjectMongoDatasourceImpl();
        const projectRepository = new ProjectRepositoryImpl(projectDatasource);
        const projectAccessService = new ProjectAccessService(projectRepository);

        // Temporal hasta implementar el módulo de notas
        const noteRepository = {
            deleteByTask: async () => {},
        } as unknown as NoteRepository;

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
