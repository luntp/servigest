import {
    obtenerHorasPrioridad,
    generarSiguienteCodigo,
    buscarClientePorId,
    buscarCategoriaPorId,
    buscarTecnicoPorId,
    contarCargaActivaTecnico,
    listarSolicitudes,
    obtenerSolicitudPorId,
    crearSolicitudConHistorial,
    actualizarEstadoConHistorial,
    asignarTecnicoConHistorial,
    obtenerHistorialSolicitud
} from '../repositories/solicitudes_repository.js';

export class ErrorNegocio extends Error {
    constructor(status, code, message) {
        super(message);
        this.name = 'ErrorNegocio';
        this.status = status;
        this.code = code;
    }
}

export const PRIORIDADES_SOLICITUD = ['critica', 'alta', 'media', 'baja'];

export const ESTADOS_SOLICITUD = [
    'registrada',
    'aprobada',
    'asignada',
    'en_proceso',
    'pendiente_informacion',
    'resuelta',
    'cerrada',
    'cancelada'
];

export const TRANSICIONES_VALIDAS = {
    registrada: ['aprobada', 'asignada', 'cancelada'],
    aprobada: ['asignada', 'cancelada'],
    asignada: ['en_proceso', 'pendiente_informacion', 'cancelada'],
    en_proceso: ['pendiente_informacion', 'resuelta', 'cancelada'],
    pendiente_informacion: ['en_proceso', 'cancelada'],
    resuelta: ['cerrada', 'en_proceso'],
    cerrada: [],
    cancelada: []
};

export const calcularFechaLimite = (fechaBase, horas) => {
    return new Date(fechaBase.getTime() + (horas * 60 * 60 * 1000));
};

const parsearFecha = (valor) => {
    const fecha = new Date(valor);
    return Number.isNaN(fecha.getTime()) ? null : fecha;
};

export const esTransicionValida = (estadoActual, estadoNuevo) => {
    const permitidos = TRANSICIONES_VALIDAS[estadoActual] || [];
    return permitidos.includes(estadoNuevo);
};

export const validarPermisoCambioEstado = (rol, estadoActual, estadoNuevo) => {
    if (rol === 'administrador' || rol === 'coordinador') {
        return true;
    }

    if (rol === 'tecnico') {
        return ['en_proceso', 'pendiente_informacion', 'resuelta'].includes(estadoNuevo);
    }

    if (rol === 'cliente') {
        if (estadoNuevo === 'cancelada' && ['registrada', 'aprobada'].includes(estadoActual)) {
            return true;
        }
        if (estadoNuevo === 'cerrada' && estadoActual === 'resuelta') {
            return true;
        }
        return false;
    }

    return false;
};

export const validarReglasAsignacion = ({ solicitud, tecnico, cargaActual }) => {
    if (['cerrada', 'cancelada'].includes(solicitud.estado)) {
        throw new ErrorNegocio(
            409,
            'SOLICITUD_NO_ASIGNABLE',
            `No se puede asignar un técnico a una solicitud en estado ${solicitud.estado}`
        );
    }

    if (!tecnico.activo) {
        throw new ErrorNegocio(400, 'TECNICO_INACTIVO', 'El técnico seleccionado no está activo');
    }

    if (tecnico.disponibilidad !== 'disponible') {
        throw new ErrorNegocio(
            409,
            'TECNICO_NO_DISPONIBLE',
            `El técnico no está disponible para recibir solicitudes (${tecnico.disponibilidad})`
        );
    }

    if (tecnico.especialidadId !== solicitud.especialidadId) {
        throw new ErrorNegocio(
            400,
            'ESPECIALIDAD_INCOMPATIBLE',
            'La especialidad del técnico no coincide con la especialidad de la solicitud'
        );
    }

    if (cargaActual >= tecnico.cargaMaxima) {
        throw new ErrorNegocio(
            409,
            'TECNICO_SIN_CAPACIDAD',
            `El técnico alcanzó su carga máxima (${tecnico.cargaMaxima} solicitudes activas)`
        );
    }
};

const verificarAccesoSolicitud = (solicitud, usuario) => {
    if (usuario.rol === 'cliente' && solicitud.clienteId !== usuario.clienteId) {
        throw new ErrorNegocio(403, 'ACCESO_DENEGADO', 'No tienes permiso para acceder a esta solicitud');
    }

    if (usuario.rol === 'tecnico' && solicitud.tecnicoId !== usuario.tecnicoId) {
        throw new ErrorNegocio(403, 'ACCESO_DENEGADO', 'Solo puedes acceder a las solicitudes asignadas a tu usuario');
    }
};

export const servicioListarSolicitudes = async ({ query = {}, usuario }) => {
    const page = query.page === undefined ? 1 : Number(query.page);
    const limit = query.limit === undefined ? 10 : Number(query.limit);

    if (!Number.isInteger(page) || page < 1) {
        throw new ErrorNegocio(400, 'PAGINACION_INVALIDA', 'El parámetro page debe ser un entero mayor o igual a 1');
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
        throw new ErrorNegocio(400, 'PAGINACION_INVALIDA', 'El parámetro limit debe estar entre 1 y 50');
    }

    const filtros = {};

    if (usuario.rol === 'cliente') {
        if (!usuario.clienteId) {
            throw new ErrorNegocio(403, 'CLIENTE_NO_VINCULADO', 'El usuario no tiene un cliente asociado');
        }
        filtros.clienteId = usuario.clienteId;
    } else if (usuario.rol === 'tecnico') {
        if (!usuario.tecnicoId) {
            throw new ErrorNegocio(403, 'TECNICO_NO_VINCULADO', 'El usuario no tiene un técnico asociado');
        }
        filtros.tecnicoId = usuario.tecnicoId;
    } else {
        if (query.clienteId) {
            filtros.clienteId = Number(query.clienteId);
        }
        if (query.tecnicoId) {
            filtros.tecnicoId = Number(query.tecnicoId);
        }
    }

    if (query.estado) {
        if (!ESTADOS_SOLICITUD.includes(query.estado)) {
            throw new ErrorNegocio(400, 'ESTADO_INVALIDO', `El estado '${query.estado}' no es válido`);
        }
        filtros.estado = query.estado;
    }

    if (query.prioridad) {
        if (!PRIORIDADES_SOLICITUD.includes(query.prioridad)) {
            throw new ErrorNegocio(400, 'PRIORIDAD_INVALIDA', `La prioridad '${query.prioridad}' no es válida`);
        }
        filtros.prioridad = query.prioridad;
    }

    if (query.especialidadId) {
        filtros.especialidadId = Number(query.especialidadId);
    }

    if (query.categoriaId) {
        filtros.categoriaId = Number(query.categoriaId);
    }

    if (query.sede) {
        filtros.sede = { contains: String(query.sede).trim() };
    }

    if (query.busqueda) {
        const termino = String(query.busqueda).trim();
        filtros.OR = [
            { codigo: { contains: termino } },
            { equipo: { contains: termino } },
            { descripcion: { contains: termino } }
        ];
    }

    if (query.desde) {
        const desde = parsearFecha(query.desde);
        if (!desde) {
            throw new ErrorNegocio(400, 'FECHA_INVALIDA', 'El parámetro desde no es una fecha válida');
        }
        filtros.fechaRegistro = { ...(filtros.fechaRegistro || {}), gte: desde };
    }

    if (query.hasta) {
        const hasta = parsearFecha(query.hasta);
        if (!hasta) {
            throw new ErrorNegocio(400, 'FECHA_INVALIDA', 'El parámetro hasta no es una fecha válida');
        }
        hasta.setHours(23, 59, 59, 999);
        filtros.fechaRegistro = { ...(filtros.fechaRegistro || {}), lte: hasta };
    }

    if (filtros.fechaRegistro && filtros.fechaRegistro.gte && filtros.fechaRegistro.lte
        && filtros.fechaRegistro.gte > filtros.fechaRegistro.lte) {
        throw new ErrorNegocio(400, 'RANGO_INVALIDO', 'La fecha desde no puede ser mayor que la fecha hasta');
    }

    return listarSolicitudes({ filtros, page, limit });
};

export const servicioRegistrarSolicitud = async ({ datos, usuario }) => {
    const clienteId = usuario.rol === 'cliente'
        ? usuario.clienteId
        : Number(datos.clienteId);

    if (!clienteId || Number.isNaN(clienteId)) {
        throw new ErrorNegocio(400, 'CLIENTE_REQUERIDO', 'Debe especificar un cliente válido');
    }

    const categoriaId = Number(datos.categoriaId);
    if (!categoriaId || Number.isNaN(categoriaId)) {
        throw new ErrorNegocio(400, 'CATEGORIA_REQUERIDA', 'Debe especificar una categoría de servicio válida');
    }

    const prioridad = String(datos.prioridad || '').trim();
    if (!PRIORIDADES_SOLICITUD.includes(prioridad)) {
        throw new ErrorNegocio(
            400,
            'PRIORIDAD_INVALIDA',
            `La prioridad debe ser una de: ${PRIORIDADES_SOLICITUD.join(', ')}`
        );
    }

    const descripcion = String(datos.descripcion || '').trim();
    const equipo = String(datos.equipo || '').trim();
    if (!descripcion || !equipo) {
        throw new ErrorNegocio(400, 'CAMPOS_INCOMPLETOS', 'La descripción y el equipo son obligatorios');
    }

    const [cliente, categoria] = await Promise.all([
        buscarClientePorId(clienteId),
        buscarCategoriaPorId(categoriaId)
    ]);

    if (!cliente || !cliente.activo) {
        throw new ErrorNegocio(404, 'CLIENTE_NO_ENCONTRADO', 'El cliente especificado no existe o está inactivo');
    }

    if (!categoria || !categoria.activo) {
        throw new ErrorNegocio(404, 'CATEGORIA_NO_ENCONTRADA', 'La categoría especificada no existe o está inactiva');
    }

    const especialidadId = datos.especialidadId
        ? Number(datos.especialidadId)
        : categoria.especialidadId;

    if (especialidadId !== categoria.especialidadId) {
        throw new ErrorNegocio(
            400,
            'ESPECIALIDAD_NO_COINCIDE',
            'La especialidad no corresponde a la categoría seleccionada'
        );
    }

    const sede = String(datos.sede || cliente.sede || '').trim();
    if (!sede) {
        throw new ErrorNegocio(400, 'SEDE_REQUERIDA', 'Debe especificar la sede de atención');
    }

    const fechaRegistro = new Date();
    const horasAtencion = await obtenerHorasPrioridad(prioridad);
    const fechaLimite = calcularFechaLimite(fechaRegistro, horasAtencion);
    const codigo = await generarSiguienteCodigo();

    const datosSolicitud = {
        codigo,
        clienteId: cliente.id,
        categoriaId: categoria.id,
        especialidadId,
        prioridad,
        descripcion,
        sede,
        equipo,
        adjunto: datos.adjunto ? String(datos.adjunto).trim() : null,
        estado: 'registrada',
        fechaRegistro,
        fechaLimite
    };

    return crearSolicitudConHistorial({
        datosSolicitud,
        usuarioId: usuario.id,
        comentario: 'Registro de la solicitud'
    });
};

export const servicioObtenerDetalleSolicitud = async ({ id, usuario }) => {
    const solicitud = await obtenerSolicitudPorId(id);

    if (!solicitud) {
        throw new ErrorNegocio(404, 'SOLICITUD_NO_ENCONTRADA', 'La solicitud solicitada no existe');
    }

    verificarAccesoSolicitud(solicitud, usuario);
    return solicitud;
};

export const servicioCambiarEstadoSolicitud = async ({
    id,
    estadoNuevo,
    comentario,
    resolucion,
    usuario
}) => {
    if (!estadoNuevo || !ESTADOS_SOLICITUD.includes(estadoNuevo)) {
        throw new ErrorNegocio(
            400,
            'ESTADO_INVALIDO',
            `El estado debe ser uno de: ${ESTADOS_SOLICITUD.join(', ')}`
        );
    }

    const solicitud = await obtenerSolicitudPorId(id);
    if (!solicitud) {
        throw new ErrorNegocio(404, 'SOLICITUD_NO_ENCONTRADA', 'La solicitud solicitada no existe');
    }

    verificarAccesoSolicitud(solicitud, usuario);

    if (solicitud.estado === estadoNuevo) {
        throw new ErrorNegocio(409, 'ESTADO_SIN_CAMBIOS', `La solicitud ya se encuentra en estado ${estadoNuevo}`);
    }

    if (!esTransicionValida(solicitud.estado, estadoNuevo)) {
        throw new ErrorNegocio(
            409,
            'TRANSICION_INVALIDA',
            `No se permite cambiar el estado de '${solicitud.estado}' a '${estadoNuevo}'`
        );
    }

    if (!validarPermisoCambioEstado(usuario.rol, solicitud.estado, estadoNuevo)) {
        throw new ErrorNegocio(
            403,
            'ROL_NO_AUTORIZADO',
            `El rol '${usuario.rol}' no tiene permisos para cambiar el estado a '${estadoNuevo}'`
        );
    }

    let resolucionFinal;
    let fechaCierreFinal;

    if (estadoNuevo === 'resuelta') {
        const textoResolucion = String(resolucion || '').trim();
        if (!textoResolucion) {
            throw new ErrorNegocio(
                400,
                'RESOLUCION_REQUERIDA',
                'Debe ingresar el detalle de la resolución para marcar la solicitud como resuelta'
            );
        }
        resolucionFinal = textoResolucion;
        fechaCierreFinal = new Date();
    } else if (estadoNuevo === 'cerrada') {
        fechaCierreFinal = solicitud.fechaCierre || new Date();
    }

    return actualizarEstadoConHistorial({
        solicitudId: solicitud.id,
        estadoAnterior: solicitud.estado,
        estadoNuevo,
        usuarioId: usuario.id,
        comentario: comentario ? String(comentario).trim() : undefined,
        resolucion: resolucionFinal,
        fechaCierre: fechaCierreFinal
    });
};

export const servicioAsignarTecnico = async ({ id, tecnicoId, motivo, usuario }) => {
    if (!['administrador', 'coordinador'].includes(usuario.rol)) {
        throw new ErrorNegocio(
            403,
            'ROL_NO_AUTORIZADO',
            'Solo un administrador o coordinador puede asignar técnicos'
        );
    }

    const idTecnicoNum = Number(tecnicoId);
    if (!idTecnicoNum || Number.isNaN(idTecnicoNum)) {
        throw new ErrorNegocio(400, 'TECNICO_REQUERIDO', 'Debe especificar un ID de técnico válido');
    }

    const [solicitud, tecnico] = await Promise.all([
        obtenerSolicitudPorId(id),
        buscarTecnicoPorId(idTecnicoNum)
    ]);

    if (!solicitud) {
        throw new ErrorNegocio(404, 'SOLICITUD_NO_ENCONTRADA', 'La solicitud solicitada no existe');
    }

    if (!tecnico) {
        throw new ErrorNegocio(404, 'TECNICO_NO_ENCONTRADO', 'El técnico especificado no existe');
    }

    const cargaActual = await contarCargaActivaTecnico(tecnico.id);
    validarReglasAsignacion({ solicitud, tecnico, cargaActual });

    const estadoNuevo = ['registrada', 'aprobada'].includes(solicitud.estado)
        ? 'asignada'
        : solicitud.estado;

    return asignarTecnicoConHistorial({
        solicitudId: solicitud.id,
        tecnicoId: tecnico.id,
        asignadoPor: usuario.id,
        motivo: motivo ? String(motivo).trim() : null,
        estadoAnterior: solicitud.estado,
        estadoNuevo,
        nombreTecnico: tecnico.nombre
    });
};

export const servicioObtenerHistorial = async ({ id, usuario }) => {
    await servicioObtenerDetalleSolicitud({ id, usuario });
    return obtenerHistorialSolicitud(id);
};