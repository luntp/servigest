import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { JWT_SECRET, JWT_EXPIRACION } from '../config/config.js';
import { prisma } from '../database/prisma.js';

export class ErrorAutenticacion extends Error {
    constructor(status, code, message) {
        super(message);
        this.name = 'ErrorAutenticacion';
        this.status = status;
        this.code = code;
    }
}

const datosPublicos = (usuario) => ({
    id: usuario.id,
    nombre: usuario.nombre,
    correo: usuario.correo,
    rol: usuario.rol,
    clienteId: usuario.clienteId,
    tecnicoId: usuario.tecnicoId
});

export const servicioLogin = async ({ datos = {} }) => {
    const correo = String(datos.correo ?? '').trim().toLowerCase();
    const clave = String(datos.clave ?? '');

    if (!correo || !clave) {
        throw new ErrorAutenticacion(400, 'CAMPOS_INCOMPLETOS', 'El correo y la clave son obligatorios');
    }

    const usuario = await prisma.usuario.findUnique({ where: { correo } });

    if (!usuario) {
        throw new ErrorAutenticacion(401, 'CREDENCIALES_INVALIDAS', 'El correo o la clave son incorrectos');
    }

    if (!usuario.activo) {
        throw new ErrorAutenticacion(401, 'USUARIO_INACTIVO', 'El usuario se encuentra inactivo');
    }

    const claveValida = await bcrypt.compare(clave, usuario.claveHash);
    if (!claveValida) {
        throw new ErrorAutenticacion(401, 'CREDENCIALES_INVALIDAS', 'El correo o la clave son incorrectos');
    }

    const token = jwt.sign(
        { id: usuario.id, correo: usuario.correo, rol: usuario.rol },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRACION }
    );

    return { token, usuario: datosPublicos(usuario) };
};

export const servicioObtenerPerfil = (usuario) => datosPublicos(usuario);

const CLAVE_MINIMA = 6;

export const servicioCambiarClave = async ({ usuario, datos = {} }) => {
    const claveActual = String(datos.claveActual ?? '');
    const claveNueva = String(datos.claveNueva ?? '');

    if (!claveActual || !claveNueva) {
        throw new ErrorAutenticacion(400, 'CAMPOS_INCOMPLETOS', 'La clave actual y la clave nueva son obligatorias');
    }

    if (claveNueva.length < CLAVE_MINIMA) {
        throw new ErrorAutenticacion(400, 'CLAVE_CORTA', 'La clave nueva debe tener al menos ' + CLAVE_MINIMA + ' caracteres');
    }

    if (claveNueva === claveActual) {
        throw new ErrorAutenticacion(400, 'CLAVE_REPETIDA', 'La clave nueva debe ser diferente a la clave actual');
    }

    const registro = await prisma.usuario.findUnique({ where: { id: usuario.id } });

    if (!registro) {
        throw new ErrorAutenticacion(401, 'USUARIO_NO_VALIDO', 'El usuario autenticado no existe');
    }

    const claveValida = await bcrypt.compare(claveActual, registro.claveHash);

    if (!claveValida) {
        throw new ErrorAutenticacion(401, 'CLAVE_INCORRECTA', 'La clave actual no es correcta');
    }

    const claveHash = await bcrypt.hash(claveNueva, 10);
    await prisma.usuario.update({ where: { id: registro.id }, data: { claveHash } });

    return { correo: registro.correo };
};

export const servicioRestablecerClave = async ({ datos = {} }) => {
    const usuarioId = Number(datos.usuarioId);
    const claveNueva = String(datos.claveNueva ?? '');

    if (!Number.isSafeInteger(usuarioId) || usuarioId <= 0) {
        throw new ErrorAutenticacion(400, 'ID_INVALIDO', 'El identificador del usuario no es valido');
    }

    if (claveNueva.length < CLAVE_MINIMA) {
        throw new ErrorAutenticacion(400, 'CLAVE_CORTA', 'La clave nueva debe tener al menos ' + CLAVE_MINIMA + ' caracteres');
    }

    const registro = await prisma.usuario.findUnique({ where: { id: usuarioId } });

    if (!registro) {
        throw new ErrorAutenticacion(404, 'USUARIO_NO_ENCONTRADO', 'El usuario no existe');
    }

    const claveHash = await bcrypt.hash(claveNueva, 10);
    await prisma.usuario.update({ where: { id: usuarioId }, data: { claveHash } });

    await prisma.notificacion.create({
        data: {
            usuarioId: usuarioId,
            tipo: 'clave_restablecida',
            mensaje: 'Un administrador restablecio la clave de su cuenta'
        }
    });

    return { usuarioId: usuarioId, correo: registro.correo };
};
