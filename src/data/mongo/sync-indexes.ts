import 'dotenv/config';
import env from 'env-var';
import mongoose from 'mongoose';
import { ConfirmationCodeModel } from './models/confirmation-code.model';
import { NoteModel } from './models/note.model';
import { PasswordResetCodeModel } from './models/password-reset-code.model';
import { ProjectModel } from './models/project.model';
import { RefreshTokenModel } from './models/refresh-token.model';
import { TaskModel } from './models/task.model';
import { UserModel } from './models/user.model';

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
