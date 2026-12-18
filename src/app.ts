import { Server } from './presentation/server.js';
import { envs } from './config/envs.js';
import { MongoDatabase } from './data/mongo/mongo.database.js';
import { AppRoutes } from './presentation/routes.js';

(() => {
    main();
})();

async function main() {
    // *Conectar a la base de datos
    await MongoDatabase.connect({
        mongoUrl: envs.MONGO_URL,
        dbName: envs.MONGO_DBNAME,
    });

    // *Crear servidor
    const server = new Server({
        port: envs.PORT,
        routes: AppRoutes.routes,
        allowedOrigins: [envs.FRONTEND_URL],
    });

    server.start();
}
