import { HydratedDocument, Schema, Types, model } from 'mongoose';
import { TASK_STATUS_VALUES, TaskStatus } from '../../../domain/entities/task/index.js';

export interface ITask {
    name: string;
    description?: string;
    status: TaskStatus;
    project: Types.ObjectId;
    createdAt?: Date;
    updatedAt?: Date;
}

const taskSchema = new Schema<ITask>(
    {
        name: {
            type: String,
            required: [true, 'El nombre de la tarea es requerido'],
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },
        status: {
            type: String,
            enum: {
                values: TASK_STATUS_VALUES,
                message: 'El estado de la tarea no es válido',
            },
            default: TaskStatus.PENDING,
        },
        project: {
            type: Schema.Types.ObjectId,
            ref: 'Project',
            required: [true, 'El proyecto es requerido'],
        },
    },
    {
        timestamps: true,
        versionKey: false,
    },
);

taskSchema.index({ project: 1, status: 1 });

export const TaskModel = model<ITask>('Task', taskSchema);
export type TaskDocument = HydratedDocument<ITask>;
