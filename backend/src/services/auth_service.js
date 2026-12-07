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
