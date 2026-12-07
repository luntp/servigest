import { response_success } from '../responses/response.js';
import {
    error_bad_request,
    error_unauthorized,
    error_forbidden,
    error_not_found,
    error_conflict,
    error_internal
} from '../responses/error.js';
import {
    servicioListarParametros,
    servicioObtenerParametro,
    servicioActualizarParametro
} from '../services/catalogos_service.js';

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
    return res.status(500).json(error_internal('Error interno al procesar el parámetro'));
};

export const listarParametrosController = async (req, res) => {
    try {
        const parametros = await servicioListarParametros();
        return res.status(200).json(response_success(parametros, 'Listado de parámetros obtenido correctamente'));
    } catch (error) {
        return manejarError(res, error, 'listarParametrosController');
    }
};

export const obtenerParametroController = async (req, res) => {
    try {
        const parametro = await servicioObtenerParametro({ clave: req.params.clave });
        return res.status(200).json(response_success(parametro, 'Parámetro obtenido correctamente'));
    } catch (error) {
        return manejarError(res, error, 'obtenerParametroController');
    }
};

export const actualizarParametroController = async (req, res) => {
    try {
        const parametro = await servicioActualizarParametro({
            clave: req.params.clave,
            datos: req.body || {}
        });
        return res.status(200).json(response_success(parametro, 'Parámetro actualizado correctamente'));
    } catch (error) {
        return manejarError(res, error, 'actualizarParametroController');
    }
};
