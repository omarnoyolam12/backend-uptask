import { HydratedDocument, Schema, Types, model } from 'mongoose';

export interface INote {
    content: string;
    task: Types.ObjectId;
    project: Types.ObjectId;
    author: Types.ObjectId;
    createdAt?: Date;
    updatedAt?: Date;
}

const noteSchema = new Schema<INote>(
    {
        content: {
            type: String,
            required: [true, 'El contenido de la nota es requerido'],
            trim: true,
        },
        task: {
            type: Schema.Types.ObjectId,
            ref: 'Task',
            required: [true, 'La tarea es requerida'],
        },
        project: {
            type: Schema.Types.ObjectId,
            ref: 'Project',
            required: [true, 'El proyecto es requerido'],
        },
        author: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'El autor es requerido'],
        },
    },
    {
        timestamps: true,
        versionKey: false,
    },
);

noteSchema.index({ task: 1 });
noteSchema.index({ project: 1 });

export const NoteModel = model<INote>('Note', noteSchema);
export type NoteDocument = HydratedDocument<INote>;
