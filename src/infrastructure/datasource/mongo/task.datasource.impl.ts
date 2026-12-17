import { isValidObjectId } from 'mongoose';
import { TaskModel } from '../../../data/mongo/models/task.model.js';
import { TaskDatasource } from '../../../domain/datasources/task.datasource.js';
import {
    CreateTaskDto,
    UpdateTaskDto,
    UpdateTaskStatusDto,
} from '../../../domain/dtos/task/index.js';
import { TaskEntity, TaskStatus } from '../../../domain/entities/task/index.js';
import { CustomError } from '../../../domain/errors/custom.error.js';

export class TaskMongoDatasourceImpl implements TaskDatasource {
    async create(dto: CreateTaskDto): Promise<TaskEntity> {
        if (!isValidObjectId(dto.projectId)) {
            throw CustomError.badRequest('ID de proyecto no válido');
        }

        const task = await TaskModel.create({
            name: dto.name,
            description: dto.description,
            project: dto.projectId,
        });

        return TaskEntity.fromObject(task.toObject());
    }

    async getByProject(projectId: string, status?: TaskStatus): Promise<TaskEntity[]> {
        if (!isValidObjectId(projectId)) {
            throw CustomError.badRequest('ID de proyecto no válido');
        }

        const filter = status ? { project: projectId, status } : { project: projectId };
        const tasks = await TaskModel.find(filter).lean();

        return tasks.map((task) => TaskEntity.fromObject(task));
    }

    async getById(id: string): Promise<TaskEntity> {
        if (!isValidObjectId(id)) {
            throw CustomError.badRequest('ID de tarea no válido');
        }

        const task = await TaskModel.findById(id).lean();
        if (!task) {
            throw CustomError.notFound('Tarea no encontrada');
        }

        return TaskEntity.fromObject(task);
    }

    async update(dto: UpdateTaskDto): Promise<TaskEntity> {
        if (!isValidObjectId(dto.id)) {
            throw CustomError.badRequest('ID de tarea no válido');
        }
        if (!isValidObjectId(dto.projectId)) {
            throw CustomError.badRequest('ID de proyecto no válido');
        }

        const updatedTask = await TaskModel.findOneAndUpdate(
            { _id: dto.id, project: dto.projectId },
            { $set: dto.values },
            { returnDocument: 'after', runValidators: true },
        ).lean();

        if (!updatedTask) {
            throw CustomError.notFound('Tarea no encontrada');
        }

        return TaskEntity.fromObject(updatedTask);
    }

    async updateStatus(dto: UpdateTaskStatusDto): Promise<TaskEntity> {
        if (!isValidObjectId(dto.id)) {
            throw CustomError.badRequest('ID de tarea no válido');
        }
        if (!isValidObjectId(dto.projectId)) {
            throw CustomError.badRequest('ID de proyecto no válido');
        }

        const updatedTask = await TaskModel.findOneAndUpdate(
            { _id: dto.id, project: dto.projectId },
            { $set: { status: dto.status } },
            { returnDocument: 'after', runValidators: true },
        ).lean();

        if (!updatedTask) {
            throw CustomError.notFound('Tarea no encontrada');
        }

        return TaskEntity.fromObject(updatedTask);
    }

    async delete(id: string): Promise<TaskEntity> {
        if (!isValidObjectId(id)) {
            throw CustomError.badRequest('ID de tarea no válido');
        }

        const deletedTask = await TaskModel.findByIdAndDelete(id).lean();
        if (!deletedTask) {
            throw CustomError.notFound('Tarea no encontrada');
        }

        return TaskEntity.fromObject(deletedTask);
    }

    async deleteByProject(projectId: string): Promise<void> {
        if (!isValidObjectId(projectId)) {
            throw CustomError.badRequest('ID de proyecto no válido');
        }

        await TaskModel.deleteMany({ project: projectId });
    }
}
