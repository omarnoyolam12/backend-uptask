import express, { Router } from 'express';
import type { Server as HttpServer } from 'http';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import colors from 'colors';

interface Options {
    port?: number;
    routes: Router;
    allowedOrigins?: string[];
}

export class Server {
    public readonly app = express();
    private readonly port: number;
    private serverListener?: HttpServer;
    private readonly routes: Router;
    private readonly allowedOrigins: string[];

    constructor(options: Options) {
        const { port = 3000, routes, allowedOrigins = [] } = options;
        this.port = port;
        this.routes = routes;
        this.allowedOrigins = allowedOrigins.map((origin) => origin.replace(/\/+$/, ''));
    }

    async start() {
        // *Proxy----------------------------------------------
        this.app.set('trust proxy', 1);

        // *Middelware-----------------------------------------
        this.app.use(
            cors({
                origin: (origin, callback) => {
                    if (!origin || this.allowedOrigins.includes(origin)) {
                        return callback(null, true);
                    }
                    return callback(new Error('Not allowed by CORS'));
                },
                credentials: true,
                methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
                allowedHeaders: ['Content-Type', 'Authorization'],
            }),
        );
        this.app.use(express.json());
        this.app.use(express.urlencoded({ extended: true }));
        this.app.use(cookieParser());

        // *Routes--------------------------------------------
        this.app.use('/api', this.routes);

        // *Correr servidor-----------------------------------
        this.serverListener = this.app.listen(this.port, () => {
            console.log(colors.green.bold(`Server running in port ${this.port}`));
        });
    }

    public close() {
        this.serverListener?.close();
    }
}
