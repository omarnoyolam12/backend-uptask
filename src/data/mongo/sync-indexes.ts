import 'dotenv/config';
import env from 'env-var';
import mongoose from 'mongoose';
import { ConfirmationCodeModel } from './models/confirmation-code.model.js';
import { NoteModel } from './models/note.model.js';
import { PasswordResetCodeModel } from './models/password-reset-code.model.js';
import { ProjectModel } from './models/project.model.js';
import { RefreshTokenModel } from './models/refresh-token.model.js';
import { TaskModel } from './models/task.model.js';
import { UserModel } from './models/user.model.js';

const MODELS = [
    UserModel,
    ConfirmationCodeModel,
    PasswordResetCodeModel,
    RefreshTokenModel,
    ProjectModel,
    TaskModel,
    NoteModel,
];

async function syncIndexes(): Promise<void> {
    const mongoUrl = env.get('MONGO_URL').required().asString();
    const dbName = env.get('MONGO_DBNAME').required().asString();

    await mongoose.connect(mongoUrl, {
        dbName,
        serverSelectionTimeoutMS: 10000,
    });

    try {
        for (const model of MODELS) {
            const dropped = await model.syncIndexes();
            console.log(
                `[sync-indexes] ${model.modelName}: synced` +
                    (dropped.length > 0 ? ` (dropped: ${dropped.join(', ')})` : ''),
            );
        }
    } finally {
        await mongoose.disconnect();
    }
}

syncIndexes().catch((error: unknown) => {
    console.error('[sync-indexes] Failed to synchronize MongoDB indexes:', error);
    process.exit(1);
});
