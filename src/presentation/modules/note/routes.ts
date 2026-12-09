import { Router } from 'express';

import { ProjectAccessService } from '../../../domain/services';
import {
    NoteMongoDatasourceImpl,
    ProjectMongoDatasourceImpl,
    TaskMongoDatasourceImpl,
} from '../../../infrastructure/datasource/mongo';
import {
    NoteRepositoryImpl,
    ProjectRepositoryImpl,
    TaskRepositoryImpl,
} from '../../../infrastructure/repository';
import { NotesController } from './controller';

export class NoteRoutes {
    static routes(): Router {
        const router = Router({ mergeParams: true });

        const noteDatasource = new NoteMongoDatasourceImpl();
        const noteRepository = new NoteRepositoryImpl(noteDatasource);

        const taskDatasource = new TaskMongoDatasourceImpl();
        const taskRepository = new TaskRepositoryImpl(taskDatasource);

        const projectDatasource = new ProjectMongoDatasourceImpl();
        const projectRepository = new ProjectRepositoryImpl(projectDatasource);
        const projectAccessService = new ProjectAccessService(projectRepository);

        const controller = new NotesController({
            noteRepository,
            taskRepository,
            projectAccessService,
        });

        router.post('/', controller.createNote);
        router.get('/', controller.getNotes);
        router.put('/:noteId', controller.updateNote);
        router.delete('/:noteId', controller.deleteNote);

        return router;
    }
}
