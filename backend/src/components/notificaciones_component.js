import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/config.js';
import { prisma } from '../database/prisma.js';
import { response_success } from '../responses/response.js';
import { error_bad_request, error_not_found, error_internal } from '../responses/error.js';

export const getNotificaciones = async (req, res) => {
    try {
        const notificaciones = await prisma.notificacion.findMany({
            where: { usuarioId: req.usuario.id },
            orderBy: { fecha: 'desc' },
            include: {
                solicitud: { select: { id: true, codigo: true } }
            }
        });

        res.status(200).json(response_success(notificaciones, 'Notificaciones del usuario'));
    } catch (error) {
        console.error('Error al listar las notificaciones:', error);
        res.status(500).json(error_internal('No se pudieron obtener las notificaciones'));
    }
}

export const patchNotificacionLeida = async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json(error_bad_request('ID_INVALIDO', 'El identificador debe ser un entero positivo'));
    }

    try {
        const cambio = await prisma.notificacion.updateMany({
            where: { id: id, usuarioId: req.usuario.id },
            data: { leida: true }
        });

        if (cambio.count === 0) {
            return res.status(404).json(error_not_found('NOTIFICACION_NO_ENCONTRADA', 'La notificación no existe'));
        }

        res.status(200).json(response_success({ id: id, leida: true }, 'Notificación marcada como leída'));
    } catch (error) {
        console.error('Error al marcar la notificación:', error);
        res.status(500).json(error_internal('No se pudo actualizar la notificación'));
    }
}

export const streamNotificaciones = async (req, res) => {
    const token = String(req.query.token || '');
    let payload;

    try {
        payload = jwt.verify(token, JWT_SECRET);
    } catch (error) {
        return res.status(401).json({ error: { code: 'TOKEN_INVALIDO', message: 'Token inválido para el stream' } });
    }

    try {
        const usuario = await prisma.usuario.findUnique({
            where: { correo: payload.correo },
            select: { id: true, activo: true }
        });

        if (!usuario || !usuario.activo) {
            return res.status(401).json({ error: { code: 'USUARIO_NO_VALIDO', message: 'Usuario no válido para el stream' } });
        }

        res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache, no-transform',
            Connection: 'keep-alive'
        });

        const ultima = await prisma.notificacion.findFirst({
            where: { usuarioId: usuario.id },
            orderBy: { id: 'desc' },
            select: { id: true }
        });

        let ultimoId = ultima ? ultima.id : 0;

        res.write('event: conectado\n');
        res.write('data: ' + JSON.stringify({ usuarioId: usuario.id }) + '\n\n');

        const consultar = setInterval(async () => {
            try {
                const nuevas = await prisma.notificacion.findMany({
                    where: { usuarioId: usuario.id, id: { gt: ultimoId } },
                    orderBy: { id: 'asc' }
                });

                for (const notificacion of nuevas) {
                    ultimoId = notificacion.id;
                    res.write('event: notificacion\n');
                    res.write('data: ' + JSON.stringify(notificacion) + '\n\n');
                }
            } catch (error) {
                console.error('Error en el stream de notificaciones:', error);
            }
        }, 3000);

        const latido = setInterval(() => {
            res.write(': ping\n\n');
        }, 15000);

        req.on('close', () => {
            clearInterval(consultar);
            clearInterval(latido);
            res.end();
        });
    } catch (error) {
        console.error('Error al abrir el stream de notificaciones:', error);
        res.status(500).json(error_internal('No se pudo abrir el stream de notificaciones'));
    }
}