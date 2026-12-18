import { HydratedDocument, Schema, Types, model } from 'mongoose';

export interface IPasswordResetCode {
    user: Types.ObjectId;
    code: string;
    attempts: number;
    expiresAt: Date;
    createdAt?: Date;
}

const PASSWORD_RESET_TTL_MS = 15 * 60 * 1000;

const passwordResetCodeSchema = new Schema<IPasswordResetCode>(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'El usuario es requerido'],
        },
        code: {
            type: String,
            required: [true, 'El código es requerido'],
            trim: true,
            match: [/^\d{6}$/, 'El código debe tener 6 dígitos'],
        },
        attempts: {
            type: Number,
            default: 0,
            min: 0,
        },
        expiresAt: {
            type: Date,
            required: [true, 'La fecha de expiración es requerida'],
            default: () => new Date(Date.now() + PASSWORD_RESET_TTL_MS),
        },
    },
    {
        timestamps: { createdAt: true, updatedAt: false },
        versionKey: false,
    },
);

passwordResetCodeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const PasswordResetCodeModel = model<IPasswordResetCode>(
    'PasswordResetCode',
    passwordResetCodeSchema,
);
export type PasswordResetCodeDocument = HydratedDocument<IPasswordResetCode>;
