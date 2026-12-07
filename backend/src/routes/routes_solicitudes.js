import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/config.js';
import { prisma } from '../database/prisma.js';
import { error_unauthorized } from '../responses/error.js';
import {
    listarSolicitudesController,
    registrarSolicitudController,
    obtenerDetalleSolicitudController,
    cambiarEstadoSolicitudController,
    asignarTecnicoController,
    obtenerHistorialSolicitudController
} from '../components/solicitudes_component.js';

export const rutas_solicitudes = new Router();

const autenticarSolicitud = async (req, res, next) => {
    try {
        const encabezado = req.headers.authorization || '';
        const [esquema, token] = encabezado.split(' ');

        if (esquema !== 'Bearer' || !token) {
            return res.status(401).json(
                error_unauthorized('TOKEN_REQUERIDO', 'Debe proporcionar un token de autenticación válido')
            );
        }

        const payload = jwt.verify(token, JWT_SECRET);
        const identificador = payload.id ?? payload.usuarioId ?? payload.sub;

        let usuario = null;
        if (identificador && !Number.isNaN(Number(identificador))) {
            usuario = await prisma.usuario.findUnique({
                where: { id: Number(identificador) },
                select: {
                    id: true,
                    nombre: true,
                    correo: true,
                    rol: true,
                    activo: true,
                    clienteId: true,
                    tecnicoId: true
                }
            });
        } else if (payload.correo) {
            usuario = await prisma.usuario.findUnique({
                where: { correo: payload.correo },
                select: {
                    id: true,
                    nombre: true,
                    correo: true,
                    rol: true,
                    activo: true,
                    clienteId: true,
                    tecnicoId: true
                }
            });
        }

        if (!usuario || !usuario.activo) {
            return res.status(401).json(
                error_unauthorized('USUARIO_NO_VALIDO', 'El usuario autenticado no existe o está inactivo')
            );
        }

        req.usuario = usuario;
        next();
    } catch (error) {
        return res.status(401).json(
            error_unauthorized('TOKEN_INVALIDO', 'El token de autenticación es inválido o ha expirado')
        );
    }
};

rutas_solicitudes.use('/solicitudes', autenticarSolicitud);

rutas_solicitudes.get('/solicitudes', listarSolicitudesController);
rutas_solicitudes.post('/solicitudes', registrarSolicitudController);
rutas_solicitudes.get('/solicitudes/:id', obtenerDetalleSolicitudController);
rutas_solicitudes.patch('/solicitudes/:id/estado', cambiarEstadoSolicitudController);
rutas_solicitudes.post('/solicitudes/:id/asignaciones', asignarTecnicoController);
rutas_solicitudes.get('/solicitudes/:id/historial', obtenerHistorialSolicitudController);