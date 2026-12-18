import { HydratedDocument, Schema, Types, model } from 'mongoose';

export interface IProject {
    name: string;
    client: string;
    description?: string;
    deadline?: Date;
    manager: Types.ObjectId;
    collaborators: Types.ObjectId[];
    createdAt?: Date;
    updatedAt?: Date;
}

const projectSchema = new Schema<IProject>(
    {
        name: {
            type: String,
            required: [true, 'El nombre del proyecto es requerido'],
            trim: true,
        },
        client: {
            type: String,
            required: [true, 'El cliente es requerido'],
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },
        deadline: {
            type: Date,
        },
        manager: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'El manager es requerido'],
            immutable: true,
        },
        collaborators: {
            type: [
                {
                    type: Schema.Types.ObjectId,
                    ref: 'User',
                },
            ],
            default: [],
            validate: {
                validator: (ids: Types.ObjectId[]) =>
                    new Set(ids.map((id) => id.toString())).size === ids.length,
                message: 'No puede haber colaboradores duplicados',
            },
        },
    },
    {
        timestamps: true,
        versionKey: false,
    },
);

projectSchema.index({ manager: 1 });
projectSchema.index({ collaborators: 1 });

export const ProjectModel = model<IProject>('Project', projectSchema);
export type ProjectDocument = HydratedDocument<IProject>;
