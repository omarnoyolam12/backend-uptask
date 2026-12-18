import 'dotenv/config';
import env from 'env-var';
import mongoose from 'mongoose';
import { TaskStatus } from '../../domain/entities/task/index.js';
import { BcryptPasswordHasher } from '../../infrastructure/adapters/bcrypt-password-hasher.adapter.js';
import { NoteModel } from './models/note.model.js';
import { ProjectModel } from './models/project.model.js';
import { TaskModel } from './models/task.model.js';
import { UserModel } from './models/user.model.js';

const DEMO_USER = {
    name: 'Usuario Demo',
    username: 'demo_uptask',
    email: 'prueba@uptask.com',
    password: 'Prueba_1234',
} as const;

interface SeedTask {
    name: string;
    description: string;
    status: TaskStatus;
    notes?: string[];
}

interface SeedProject {
    name: string;
    client: string;
    description: string;
    daysFromNow: number;
    tasks: SeedTask[];
}

const DEMO_PROJECTS: SeedProject[] = [
    {
        name: 'Rediseño Plataforma E-Commerce',
        client: 'NovaRetail',
        description:
            'Actualización integral de la tienda en línea con nuevo flujo de checkout y panel administrativo.',
        daysFromNow: 21,
        tasks: [
            {
                name: 'Definir paleta y tokens de diseño',
                description: 'Estandarizar tipografía, espaciados y variantes de botones.',
                status: TaskStatus.COMPLETED,
                notes: ['Aprobado por el equipo de producto en la revisión semanal.'],
            },
            {
                name: 'Implementar carrito persistente',
                description: 'Sincronizar estado del carrito entre sesiones y dispositivos.',
                status: TaskStatus.IN_REVIEW,
            },
            {
                name: 'Integrar pasarela de pagos',
                description: 'Configurar webhooks y manejo de errores en checkout.',
                status: TaskStatus.IN_PROGRESS,
                notes: ['Pendiente validar pruebas en ambiente sandbox.'],
            },
            {
                name: 'Optimizar imágenes del catálogo',
                description: 'Convertir assets principales a WebP con carga diferida.',
                status: TaskStatus.PENDING,
            },
        ],
    },
    {
        name: 'Portal de Analíticas SaaS',
        client: 'MetricFlow',
        description: 'Dashboard interactivo de métricas en tiempo real para clientes B2B.',
        daysFromNow: 35,
        tasks: [
            {
                name: 'Diseñar layout de reportes',
                description: 'Estructurar vistas por rango de fechas y exportación CSV.',
                status: TaskStatus.COMPLETED,
            },
            {
                name: 'Configurar filtros por equipo',
                description: 'Permitir segmentar métricas por departamento y rol.',
                status: TaskStatus.ON_HOLD,
                notes: ['En espera de confirmación de permisos por parte del cliente.'],
            },
            {
                name: 'Conectar gráficas de retención',
                description: 'Consumir endpoints de cohortes mensuales.',
                status: TaskStatus.PENDING,
            },
        ],
    },
];

async function seedDemo(): Promise<void> {
    const mongoUrl = env.get('MONGO_URL').required().asString();
    const dbName = env.get('MONGO_DBNAME').required().asString();

    await mongoose.connect(mongoUrl, {
        dbName,
        serverSelectionTimeoutMS: 10000,
    });

    try {
        const hasher = new BcryptPasswordHasher();
        const hashedPassword = await hasher.hash(DEMO_USER.password);

        let user = await UserModel.findOne({ email: DEMO_USER.email });

        if (user) {
            user.password = hashedPassword;
            user.isConfirmed = true;
            await user.save();
            console.log(`[seed-demo] Usuario demo actualizado: ${user.email}`);
        } else {
            user = await UserModel.create({
                name: DEMO_USER.name,
                username: DEMO_USER.username,
                email: DEMO_USER.email,
                password: hashedPassword,
                isConfirmed: true,
            });
            console.log(`[seed-demo] Usuario demo creado: ${user.email}`);
        }

        const existingProjects = await ProjectModel.countDocuments({ manager: user._id });

        if (existingProjects === 0) {
            for (const projectData of DEMO_PROJECTS) {
                const deadline = new Date();
                deadline.setDate(deadline.getDate() + projectData.daysFromNow);

                const project = await ProjectModel.create({
                    name: projectData.name,
                    client: projectData.client,
                    description: projectData.description,
                    deadline,
                    manager: user._id,
                    collaborators: [],
                });

                for (const taskData of projectData.tasks) {
                    const task = await TaskModel.create({
                        name: taskData.name,
                        description: taskData.description,
                        status: taskData.status,
                        project: project._id,
                    });

                    if (taskData.notes?.length) {
                        await NoteModel.insertMany(
                            taskData.notes.map((content) => ({
                                content,
                                task: task._id,
                                project: project._id,
                                author: user._id,
                            })),
                        );
                    }
                }
            }
            console.log(
                `[seed-demo] ${DEMO_PROJECTS.length} proyectos de ejemplo creados para ${user.email}`,
            );
        } else {
            console.log(
                `[seed-demo] El usuario ya tiene ${existingProjects} proyecto(s); se omitió la creación de ejemplos.`,
            );
        }
    } finally {
        await mongoose.disconnect();
    }
}

seedDemo().catch((error: unknown) => {
    console.error('[seed-demo] Error al ejecutar el seed de cuenta demo:', error);
    process.exit(1);
});
