import express from 'express';
import cors from 'cors';
import { PORT, config_cors } from './config/config.js';
import { prisma } from './database/prisma.js';
import { rutas_auth } from './routes/routes_auth.js';
import { rutas_clientes } from './routes/routes_clientes.js';
import { rutas_tecnicos } from './routes/routes_tecnicos.js';
import { rutas_especialidades } from './routes/routes_especialidades.js';
import { rutas_categorias } from './routes/routes_categorias.js';
import { rutas_parametros } from './routes/routes_parametros.js';
import { rutas_solicitudes } from './routes/routes_solicitudes.js';
import { rutas_dashboard } from './routes/routes_dashboard.js';
import { rutas_notificaciones } from './routes/routes_notificaciones.js';
import { rutas_docs } from './routes/routes_docs.js';
import { error_not_found, error_bad_request, error_internal } from './responses/error.js';

const app = express();

app.use(cors(config_cors.application.cors.server));
app.use(express.json());

app.get('/api/salud', async (req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;
        res.status(200).json({
            success: true,
            data: { api: 'ok', base: 'ok' },
            message: 'Servicio disponible'
        });
    } catch (error) {
        res.status(500).json(error_internal('No se pudo conectar a la base de datos'));
    }
});

app.use('/api', rutas_auth);
app.use('/api', rutas_clientes);
app.use('/api', rutas_tecnicos);
app.use('/api', rutas_especialidades);
app.use('/api', rutas_categorias);
app.use('/api', rutas_parametros);
app.use('/api', rutas_solicitudes);
app.use('/api', rutas_dashboard);
app.use('/api', rutas_notificaciones);
app.use(rutas_docs);

app.use((req, res) => {
    res.status(404).json(error_not_found('RUTA_NO_ENCONTRADA', 'Ruta de acceso NO válida'));
});

app.use((error, req, res, next) => {
    if (error instanceof SyntaxError && error.status === 400 && 'body' in error)
        return res.status(400).json(error_bad_request('JSON_INVALIDO', 'El cuerpo de la solicitud no es un JSON válido'));

    console.error('Error no controlado:', error);
    res.status(500).json(error_internal('Error interno del servidor'));
});

app.listen(PORT, () => {
    console.log(`Servidor express inicializado en el puerto ${PORT}`);
});

prisma.$connect()
    .then(() => console.log('Conexion a MySQL establecida'))
    .catch(() => {
        console.error('No se pudo conectar a MySQL.');
        console.error('Revise el archivo .env y que el servidor de MySQL este encendido.');
    });
