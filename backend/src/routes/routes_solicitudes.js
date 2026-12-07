import { Router } from 'express';
import { verificarToken } from '../middlewares/auth.js';
import {
    listarSolicitudesController,
    registrarSolicitudController,
    obtenerDetalleSolicitudController,
    cambiarEstadoSolicitudController,
    asignarTecnicoController,
    obtenerHistorialSolicitudController
} from '../components/solicitudes_component.js';

export const rutas_solicitudes = new Router();

rutas_solicitudes.use('/solicitudes', verificarToken);

rutas_solicitudes.get('/solicitudes', listarSolicitudesController);
rutas_solicitudes.post('/solicitudes', registrarSolicitudController);
rutas_solicitudes.get('/solicitudes/:id', obtenerDetalleSolicitudController);
rutas_solicitudes.patch('/solicitudes/:id/estado', cambiarEstadoSolicitudController);
rutas_solicitudes.post('/solicitudes/:id/asignaciones', asignarTecnicoController);
rutas_solicitudes.get('/solicitudes/:id/historial', obtenerHistorialSolicitudController);
