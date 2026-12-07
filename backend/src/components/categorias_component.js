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
    servicioListarCategorias,
    servicioObtenerCategoria,
    servicioCrearCategoria,
    servicioActualizarCategoria,
    servicioDesactivarCategoria
} from '../services/catalogos_service.js';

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
    return res.status(500).json(error_internal('Error interno al procesar la categoría'));
};

export const listarCategoriasController = async (req, res) => {
    try {
        const resultado = await servicioListarCategorias({ query: req.query });
        return res.status(200).json(
            response_success(resultado.registros, 'Listado de categorías obtenido correctamente', resultado.meta)
        );
    } catch (error) {
        return manejarError(res, error, 'listarCategoriasController');
    }
};

export const obtenerCategoriaController = async (req, res) => {
    try {
        const id = parsearId(req.params.id);
        if (!id) {
            return res.status(400).json(
                error_bad_request('ID_INVALIDO', 'El identificador de la categoría debe ser un entero positivo')
            );
        }
        const categoria = await servicioObtenerCategoria({ id });
        return res.status(200).json(response_success(categoria, 'Categoría obtenida correctamente'));
    } catch (error) {
        return manejarError(res, error, 'obtenerCategoriaController');
    }
};

export const registrarCategoriaController = async (req, res) => {
    try {
        const categoria = await servicioCrearCategoria({ datos: req.body || {} });
        return res.status(201).json(response_created(categoria, 'Categoría registrada correctamente'));
    } catch (error) {
        return manejarError(res, error, 'registrarCategoriaController');
    }
};

export const actualizarCategoriaController = async (req, res) => {
    try {
        const id = parsearId(req.params.id);
        if (!id) {
            return res.status(400).json(
                error_bad_request('ID_INVALIDO', 'El identificador de la categoría debe ser un entero positivo')
            );
        }
        const categoria = await servicioActualizarCategoria({ id, datos: req.body || {} });
        return res.status(200).json(response_success(categoria, 'Categoría actualizada correctamente'));
    } catch (error) {
        return manejarError(res, error, 'actualizarCategoriaController');
    }
};

export const desactivarCategoriaController = async (req, res) => {
    try {
        const id = parsearId(req.params.id);
        if (!id) {
            return res.status(400).json(
                error_bad_request('ID_INVALIDO', 'El identificador de la categoría debe ser un entero positivo')
            );
        }
        const categoria = await servicioDesactivarCategoria({ id });
        return res.status(200).json(response_success(categoria, 'Categoría desactivada correctamente'));
    } catch (error) {
        return manejarError(res, error, 'desactivarCategoriaController');
    }
};
