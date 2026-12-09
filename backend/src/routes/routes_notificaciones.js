import { Router } from 'express';
import { verificarToken } from '../middlewares/auth.js';
import {
    getNotificaciones,
    patchNotificacionLeida,
    streamNotificaciones
} from '../components/notificaciones_component.js';

export const rutas_notificaciones = new Router();

rutas_notificaciones.get('/notificaciones/stream', streamNotificaciones);
rutas_notificaciones.get('/notificaciones', verificarToken, getNotificaciones);
rutas_notificaciones.patch('/notificaciones/:id/leida', verificarToken, patchNotificacionLeida);