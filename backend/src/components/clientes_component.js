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
    servicioListarClientes,
    servicioObtenerCliente,
    servicioCrearCliente,
    servicioActualizarCliente,
    servicioDesactivarCliente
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
    return res.status(500).json(error_internal('Error interno al procesar el cliente'));
};

export const listarClientesController = async (req, res) => {
    try {
        const resultado = await servicioListarClientes({ query: req.query });
        return res.status(200).json(
            response_success(resultado.registros, 'Listado de clientes obtenido correctamente', resultado.meta)
        );
    } catch (error) {
        return manejarError(res, error, 'listarClientesController');
    }
};

export const obtenerClienteController = async (req, res) => {
    try {
        const id = parsearId(req.params.id);
        if (!id) {
            return res.status(400).json(
                error_bad_request('ID_INVALIDO', 'El identificador del cliente debe ser un entero positivo')
            );
        }
        const cliente = await servicioObtenerCliente({ id });
        return res.status(200).json(response_success(cliente, 'Cliente obtenido correctamente'));
    } catch (error) {
        return manejarError(res, error, 'obtenerClienteController');
    }
};

export const registrarClienteController = async (req, res) => {
    try {
        const cliente = await servicioCrearCliente({ datos: req.body || {} });
        return res.status(201).json(response_created(cliente, 'Cliente registrado correctamente'));
    } catch (error) {
        return manejarError(res, error, 'registrarClienteController');
    }
};

export const actualizarClienteController = async (req, res) => {
    try {
        const id = parsearId(req.params.id);
        if (!id) {
            return res.status(400).json(
                error_bad_request('ID_INVALIDO', 'El identificador del cliente debe ser un entero positivo')
            );
        }
        const cliente = await servicioActualizarCliente({ id, datos: req.body || {} });
        return res.status(200).json(response_success(cliente, 'Cliente actualizado correctamente'));
    } catch (error) {
        return manejarError(res, error, 'actualizarClienteController');
    }
};

export const desactivarClienteController = async (req, res) => {
    try {
        const id = parsearId(req.params.id);
        if (!id) {
            return res.status(400).json(
                error_bad_request('ID_INVALIDO', 'El identificador del cliente debe ser un entero positivo')
            );
        }
        const cliente = await servicioDesactivarCliente({ id });
        return res.status(200).json(response_success(cliente, 'Cliente desactivado correctamente'));
    } catch (error) {
        return manejarError(res, error, 'desactivarClienteController');
    }
};
