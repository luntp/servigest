import { config } from 'dotenv';
import { fileURLToPath } from 'node:url';

config({ path: fileURLToPath(new URL('../../.env', import.meta.url)) });

export const PORT = process.env.PORT || 3000;
export const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';
export const JWT_SECRET = process.env.JWT_SECRET || 'servigest';
export const JWT_EXPIRACION = process.env.JWT_EXPIRACION || '8h';

export const HOST_DB = process.env.DB_HOST;
export const USER_DB = process.env.DB_USER;
export const PASSWORD_DB = process.env.DB_PASSWORD;
export const NAME_DB = process.env.DB_NAME;
export const PORT_DB = Number(process.env.DB_PORT) || 3306;

export const config_cors = {
    application: {
        cors: {
            server: {
                origin: CORS_ORIGIN,
                methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
                credentials: false
            }
        }
    }
}
