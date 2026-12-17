import { isValidObjectId } from 'mongoose';
import { ProjectModel } from '../../../data/mongo/models/project.model.js';
import { ProjectDatasource } from '../../../domain/datasources/project.datasource.js';
import { CreateProjectDto, UpdateProjectDto } from '../../../domain/dtos/project/index.js';
import { ProjectEntity } from '../../../domain/entities/project/index.js';
import { CustomError } from '../../../domain/errors/custom.error.js';

export class ProjectMongoDatasourceImpl implements ProjectDatasource {
    async create(dto: CreateProjectDto): Promise<ProjectEntity> {
        if (!isValidObjectId(dto.managerId)) {
            throw CustomError.badRequest('ID de usuario no válido');
        }

        const project = await ProjectModel.create({
            name: dto.name,
            client: dto.client,
            description: dto.description,
            deadline: dto.deadline,
            manager: dto.managerId,
        });

        return ProjectEntity.fromObject(project);
    }

    async getAllByUser(userId: string): Promise<ProjectEntity[]> {
        if (!isValidObjectId(userId)) {
            throw CustomError.badRequest('ID de usuario no válido');
        }

        const projects = await ProjectModel.find({
            $or: [{ manager: userId }, { collaborators: userId }],
        }).lean();

        return projects.map((project) => ProjectEntity.fromObject(project));
    }

    async getById(id: string): Promise<ProjectEntity> {
        if (!isValidObjectId(id)) {
            throw CustomError.badRequest('ID de proyecto no válido');
        }

        const project = await ProjectModel.findById(id).lean();
        if (!project) {
            throw CustomError.notFound('Proyecto no encontrado');
        }

        return ProjectEntity.fromObject(project);
    }

    async update(dto: UpdateProjectDto): Promise<ProjectEntity> {
        if (!isValidObjectId(dto.id)) {
            throw CustomError.badRequest('ID de proyecto no válido');
        }

        const updatedProject = await ProjectModel.findByIdAndUpdate(
            dto.id,
            { $set: dto.values },
            { returnDocument: 'after', runValidators: true },
        ).lean();

        if (!updatedProject) {
            throw CustomError.notFound('Proyecto no encontrado');
        }

        return ProjectEntity.fromObject(updatedProject);
    }

    async delete(id: string): Promise<ProjectEntity> {
        if (!isValidObjectId(id)) {
            throw CustomError.badRequest('ID de proyecto no válido');
        }

        const deletedProject = await ProjectModel.findByIdAndDelete(id).lean();
        if (!deletedProject) {
            throw CustomError.notFound('Proyecto no encontrado');
        }

        return ProjectEntity.fromObject(deletedProject);
    }

    async addCollaborator(projectId: string, userId: string): Promise<ProjectEntity> {
        if (!isValidObjectId(projectId)) {
            throw CustomError.badRequest('ID de proyecto no válido');
        }
        if (!isValidObjectId(userId)) {
            throw CustomError.badRequest('ID de usuario no válido');
        }

        const updatedProject = await ProjectModel.findByIdAndUpdate(
            projectId,
            { $addToSet: { collaborators: userId } },
            { returnDocument: 'after' },
        ).lean();

        if (!updatedProject) {
            throw CustomError.notFound('Proyecto no encontrado');
        }

        return ProjectEntity.fromObject(updatedProject);
    }

    async removeCollaborator(projectId: string, userId: string): Promise<ProjectEntity> {
        if (!isValidObjectId(projectId)) {
            throw CustomError.badRequest('ID de proyecto no válido');
        }
        if (!isValidObjectId(userId)) {
            throw CustomError.badRequest('ID de usuario no válido');
        }

        const updatedProject = await ProjectModel.findByIdAndUpdate(
            projectId,
            { $pull: { collaborators: userId } },
            { returnDocument: 'after' },
        ).lean();

        if (!updatedProject) {
            throw CustomError.notFound('Proyecto no encontrado');
        }

        return ProjectEntity.fromObject(updatedProject);
    }
}
