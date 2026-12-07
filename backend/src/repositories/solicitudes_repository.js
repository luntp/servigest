import { prisma } from '../database/prisma.js';

const ESTADOS_ACTIVOS_TECNICO = ['asignada', 'en_proceso', 'pendiente_informacion'];

const INCLUDE_DETALLE_SOLICITUD = {
    cliente: {
        select: { id: true, nombre: true, ruc: true, correo: true, telefono: true, sede: true }
    },
    categoria: {
        select: { id: true, nombre: true, especialidadId: true }
    },
    especialidad: {
        select: { id: true, nombre: true }
    },
    tecnico: {
        select: { id: true, nombre: true, correo: true, telefono: true, disponibilidad: true, cargaMaxima: true }
    },
    asignaciones: {
        where: { activa: true },
        include: {
            tecnico: { select: { id: true, nombre: true, correo: true } },
            usuario: { select: { id: true, nombre: true, rol: true } }
        },
        orderBy: { fecha: 'desc' }
    }
};

export const obtenerHorasPrioridad = async (prioridad) => {
    const parametro = await prisma.parametroOperativo.findUnique({
        where: { clave: `horas_${prioridad}` }
    });

    if (parametro && !Number.isNaN(Number(parametro.valor))) {
        return Number(parametro.valor);
    }

    const respaldo = { critica: 4, alta: 8, media: 24, baja: 72 };
    return respaldo[prioridad] ?? 24;
};

export const generarSiguienteCodigo = async () => {
    const anio = new Date().getFullYear();
    const ultima = await prisma.solicitud.findFirst({
        orderBy: { id: 'desc' },
        select: { id: true }
    });

    const correlativo = (ultima?.id ?? 0) + 1;
    return `SOL-${anio}-${String(correlativo).padStart(4, '0')}`;
};

export const buscarClientePorId = async (id) => {
    return prisma.cliente.findUnique({ where: { id } });
};

export const buscarCategoriaPorId = async (id) => {
    return prisma.categoriaServicio.findUnique({
        where: { id },
        include: { especialidad: true }
    });
};

export const buscarEspecialidadPorId = async (id) => {
    return prisma.especialidad.findUnique({ where: { id } });
};

export const buscarTecnicoPorId = async (id) => {
    return prisma.tecnico.findUnique({
        where: { id },
        include: { especialidad: true }
    });
};

export const contarCargaActivaTecnico = async (tecnicoId) => {
    return prisma.solicitud.count({
        where: {
            tecnicoId,
            estado: { in: ESTADOS_ACTIVOS_TECNICO }
        }
    });
};

export const listarSolicitudes = async ({ filtros = {}, page = 1, limit = 10 }) => {
    const skip = (page - 1) * limit;

    const [total, registros] = await Promise.all([
        prisma.solicitud.count({ where: filtros }),
        prisma.solicitud.findMany({
            where: filtros,
            include: {
                cliente: { select: { id: true, nombre: true, ruc: true, sede: true } },
                categoria: { select: { id: true, nombre: true } },
                especialidad: { select: { id: true, nombre: true } },
                tecnico: { select: { id: true, nombre: true, correo: true } }
            },
            orderBy: { fechaRegistro: 'desc' },
            skip,
            take: limit
        })
    ]);

    return {
        registros,
        meta: {
            total,
            page,
            limit,
            totalPaginas: Math.ceil(total / limit) || 1
        }
    };
};

export const obtenerSolicitudPorId = async (id) => {
    return prisma.solicitud.findUnique({
        where: { id },
        include: INCLUDE_DETALLE_SOLICITUD
    });
};

export const crearSolicitudConHistorial = async ({ datosSolicitud, usuarioId, comentario }) => {
    return prisma.$transaction(async (tx) => {
        const nueva = await tx.solicitud.create({
            data: datosSolicitud,
            include: INCLUDE_DETALLE_SOLICITUD
        });

        await tx.historialSolicitud.create({
            data: {
                solicitudId: nueva.id,
                estadoAnterior: null,
                estadoNuevo: nueva.estado,
                usuarioId,
                comentario: comentario || 'Registro de la solicitud'
            }
        });

        const coordinadores = await tx.usuario.findMany({
            where: { rol: 'coordinador', activo: true },
            select: { id: true }
        });

        if (coordinadores.length > 0) {
            await tx.notificacion.createMany({
                data: coordinadores.map((coord) => ({
                    usuarioId: coord.id,
                    solicitudId: nueva.id,
                    tipo: 'registro',
                    mensaje: `Nueva solicitud ${nueva.codigo} registrada.`
                }))
            });
        }

        return nueva;
    });
};

export const actualizarEstadoConHistorial = async ({
    solicitudId,
    estadoAnterior,
    estadoNuevo,
    usuarioId,
    comentario,
    resolucion,
    fechaCierre
}) => {
    return prisma.$transaction(async (tx) => {
        const dataUpdate = { estado: estadoNuevo };

        if (resolucion !== undefined) {
            dataUpdate.resolucion = resolucion;
        }
        if (fechaCierre !== undefined) {
            dataUpdate.fechaCierre = fechaCierre;
        }

        const cambio = await tx.solicitud.updateMany({
            where: { id: solicitudId, estado: estadoAnterior },
            data: dataUpdate
        });

        if (cambio.count === 0) {
            const error = new Error('La solicitud cambió de estado mientras se procesaba la operación');
            error.status = 409;
            error.code = 'ESTADO_DESACTUALIZADO';
            throw error;
        }

        const actualizada = await tx.solicitud.findUnique({
            where: { id: solicitudId },
            include: INCLUDE_DETALLE_SOLICITUD
        });

        await tx.historialSolicitud.create({
            data: {
                solicitudId,
                estadoAnterior,
                estadoNuevo,
                usuarioId,
                comentario: comentario || `Cambio de estado a ${estadoNuevo}`
            }
        });

        const usuarioCliente = await tx.usuario.findFirst({
            where: { clienteId: actualizada.clienteId, activo: true },
            select: { id: true }
        });

        if (usuarioCliente) {
            await tx.notificacion.create({
                data: {
                    usuarioId: usuarioCliente.id,
                    solicitudId,
                    tipo: 'estado',
                    mensaje: `Tu solicitud ${actualizada.codigo} cambió al estado ${estadoNuevo}.`
                }
            });
        }

        return actualizada;
    });
};

export const asignarTecnicoConHistorial = async ({
    solicitudId,
    tecnicoId,
    asignadoPor,
    motivo,
    estadoAnterior,
    estadoNuevo,
    nombreTecnico
}) => {
    return prisma.$transaction(async (tx) => {
        await tx.asignacion.updateMany({
            where: { solicitudId, activa: true },
            data: { activa: false }
        });

        await tx.asignacion.create({
            data: {
                solicitudId,
                tecnicoId,
                asignadoPor,
                motivo: motivo || null,
                activa: true
            }
        });

        const actualizada = await tx.solicitud.update({
            where: { id: solicitudId },
            data: {
                tecnicoId,
                estado: estadoNuevo
            },
            include: INCLUDE_DETALLE_SOLICITUD
        });

        await tx.historialSolicitud.create({
            data: {
                solicitudId,
                estadoAnterior,
                estadoNuevo,
                usuarioId: asignadoPor,
                comentario: motivo
                    ? `Asignación al técnico ${nombreTecnico}: ${motivo}`
                    : `Asignación al técnico ${nombreTecnico}`
            }
        });

        const notificaciones = [];

        const usuarioTecnico = await tx.usuario.findFirst({
            where: { tecnicoId, activo: true },
            select: { id: true }
        });
        if (usuarioTecnico) {
            notificaciones.push({
                usuarioId: usuarioTecnico.id,
                solicitudId,
                tipo: 'asignacion',
                mensaje: `Se te asignó la solicitud ${actualizada.codigo}.`
            });
        }

        const usuarioCliente = await tx.usuario.findFirst({
            where: { clienteId: actualizada.clienteId, activo: true },
            select: { id: true }
        });
        if (usuarioCliente) {
            notificaciones.push({
                usuarioId: usuarioCliente.id,
                solicitudId,
                tipo: 'asignacion',
                mensaje: `Tu solicitud ${actualizada.codigo} fue asignada a un técnico.`
            });
        }

        if (notificaciones.length > 0) {
            await tx.notificacion.createMany({ data: notificaciones });
        }

        return actualizada;
    });
};

export const obtenerHistorialSolicitud = async (solicitudId) => {
    return prisma.historialSolicitud.findMany({
        where: { solicitudId },
        include: {
            usuario: {
                select: { id: true, nombre: true, correo: true, rol: true }
            }
        },
        orderBy: { fecha: 'asc' }
    });
};