import { response_success, response_created } from '../responses/response.js';
import {
    error_bad_request,
    error_unauthorized,
    error_forbidden,
    error_not_found,
    error_conflict,
    error_internal
} from '../responses/error.js';
import {
    servicioListarSolicitudes,
    servicioRegistrarSolicitud,
    servicioObtenerDetalleSolicitud,
    servicioCambiarEstadoSolicitud,
    servicioAsignarTecnico,
    servicioObtenerHistorial
} from '../services/solicitudes_service.js';

const parsearId = (valor) => {
    if (typeof valor !== 'string' || !/^[1-9]\d*$/.test(valor)) {
        return null;
    }

    const id = Number(valor);
    return Number.isSafeInteger(id) ? id : null;
};

const manejarError = (res, error, contexto) => {
    if (error && error.status && error.code) {
        switch (error.status) {
            case 400:
                return res.status(400).json(error_bad_request(error.code, error.message));
            case 401:
                return res.status(401).json(error_unauthorized(error.code, error.message));
            case 403:
                return res.status(403).json(error_forbidden(error.code, error.message));
            case 404:
                return res.status(404).json(error_not_found(error.code, error.message));
            case 409:
                return res.status(409).json(error_conflict(error.code, error.message));
            default:
                return res.status(error.status).json(error_bad_request(error.code, error.message));
        }
    }

    console.error(`Error en ${contexto}:`, error);
    return res.status(500).json(error_internal('Error interno al procesar la solicitud'));
};

export const listarSolicitudesController = async (req, res) => {
    try {
        const resultado = await servicioListarSolicitudes({
            query: req.query,
            usuario: req.usuario
        });

        return res.status(200).json(
            response_success(
                resultado.registros,
                'Listado de solicitudes obtenido correctamente',
                resultado.meta
            )
        );
    } catch (error) {
        return manejarError(res, error, 'listarSolicitudesController');
    }
};

export const registrarSolicitudController = async (req, res) => {
    try {
        const nueva = await servicioRegistrarSolicitud({
            datos: req.body || {},
            usuario: req.usuario
        });

        return res.status(201).json(
            response_created(nueva, 'Solicitud registrada correctamente')
        );
    } catch (error) {
        return manejarError(res, error, 'registrarSolicitudController');
    }
};

export const obtenerDetalleSolicitudController = async (req, res) => {
    try {
        const id = parsearId(req.params.id);
        if (!id) {
            return res.status(400).json(
                error_bad_request('ID_INVALIDO', 'El identificador de la solicitud debe ser un entero positivo')
            );
        }

        const solicitud = await servicioObtenerDetalleSolicitud({
            id,
            usuario: req.usuario
        });

        return res.status(200).json(
            response_success(solicitud, 'Detalle de la solicitud obtenido correctamente')
        );
    } catch (error) {
        return manejarError(res, error, 'obtenerDetalleSolicitudController');
    }
};

export const cambiarEstadoSolicitudController = async (req, res) => {
    try {
        const id = parsearId(req.params.id);
        if (!id) {
            return res.status(400).json(
                error_bad_request('ID_INVALIDO', 'El identificador de la solicitud debe ser un entero positivo')
            );
        }

        const { estado, estadoNuevo, comentario, resolucion } = req.body || {};

        const actualizada = await servicioCambiarEstadoSolicitud({
            id,
            estadoNuevo: estado ?? estadoNuevo,
            comentario,
            resolucion,
            usuario: req.usuario
        });

        return res.status(200).json(
            response_success(actualizada, 'Estado de la solicitud actualizado correctamente')
        );
    } catch (error) {
        return manejarError(res, error, 'cambiarEstadoSolicitudController');
    }
};

export const asignarTecnicoController = async (req, res) => {
    try {
        const id = parsearId(req.params.id);
        if (!id) {
            return res.status(400).json(
                error_bad_request('ID_INVALIDO', 'El identificador de la solicitud debe ser un entero positivo')
            );
        }

        const { tecnicoId, motivo } = req.body || {};

        const actualizada = await servicioAsignarTecnico({
            id,
            tecnicoId,
            motivo,
            usuario: req.usuario
        });

        return res.status(201).json(
            response_created(actualizada, 'Técnico asignado correctamente')
        );
    } catch (error) {
        return manejarError(res, error, 'asignarTecnicoController');
    }
};

export const obtenerHistorialSolicitudController = async (req, res) => {
    try {
        const id = parsearId(req.params.id);
        if (!id) {
            return res.status(400).json(
                error_bad_request('ID_INVALIDO', 'El identificador de la solicitud debe ser un entero positivo')
            );
        }

        const historial = await servicioObtenerHistorial({
            id,
            usuario: req.usuario
        });

        return res.status(200).json(
            response_success(historial, 'Historial de la solicitud obtenido correctamente')
        );
    } catch (error) {
        return manejarError(res, error, 'obtenerHistorialSolicitudController');
    }
};