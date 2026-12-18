import 'dotenv/config';
import env from 'env-var';

export const envs = {
    PORT: env.get('PORT').required().asPortNumber(),
    NODE_ENV: env.get('NODE_ENV').required().asString(),
    MONGO_URL: env.get('MONGO_URL').required().asString(),
    MONGO_DBNAME: env.get('MONGO_DBNAME').required().asString(),
    JWT_SECRET: env.get('JWT_SECRET').required().asString(),
    EMAIL_API_KEY: env.get('EMAIL_API_KEY').required().asString(),
    FRONTEND_URL: env.get('FRONTEND_URL').required().asString().replace(/\/+$/, ''),
    CLOUDINARY_CLOUD_NAME: env.get('CLOUDINARY_CLOUD_NAME').default('').asString(),
    CLOUDINARY_API_KEY: env.get('CLOUDINARY_API_KEY').default('').asString(),
    CLOUDINARY_API_SECRET: env.get('CLOUDINARY_API_SECRET').default('').asString(),
    EMAIL_DEFAULT_FROM: env.get('EMAIL_DEFAULT_FROM').required().asString(),
};
