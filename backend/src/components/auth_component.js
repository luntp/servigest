import { response_success } from '../responses/response.js';
import { error_bad_request, error_unauthorized, error_not_found, error_internal } from '../responses/error.js';
import { servicioLogin, servicioObtenerPerfil, servicioCambiarClave, servicioRestablecerClave } from '../services/auth_service.js';

const manejarError = (res, error) => {
    if (error && error.status && error.code) {
        if (error.status === 400) {
            return res.status(400).json(error_bad_request(error.code, error.message));
        }
        if (error.status === 401) {
            return res.status(401).json(error_unauthorized(error.code, error.message));
        }
        if (error.status === 404) {
            return res.status(404).json(error_not_found(error.code, error.message));
        }
    }

    console.error('Error en auth_component:', error);
    return res.status(500).json(error_internal('Error interno al procesar la autenticación'));
};

export const loginController = async (req, res) => {
    try {
        const resultado = await servicioLogin({ datos: req.body || {} });
        return res.status(200).json(response_success(resultado, 'Inicio de sesión correcto'));
    } catch (error) {
        return manejarError(res, error);
    }
};

export const perfilController = (req, res) => {
    try {
        const perfil = servicioObtenerPerfil(req.usuario);
        return res.status(200).json(response_success(perfil, 'Perfil del usuario autenticado'));
    } catch (error) {
        return manejarError(res, error);
    }
};

export const cambiarClaveController = async (req, res) => {
    try {
        const resultado = await servicioCambiarClave({ usuario: req.usuario, datos: req.body || {} });
        return res.status(200).json(response_success(resultado, 'Clave actualizada correctamente'));
    } catch (error) {
        return manejarError(res, error);
    }
};

export const restablecerClaveController = async (req, res) => {
    try {
        const datos = req.body || {};
        const resultado = await servicioRestablecerClave({
            datos: { usuarioId: req.params.id, claveNueva: datos.claveNueva }
        });
        return res.status(200).json(response_success(resultado, 'Clave restablecida correctamente'));
    } catch (error) {
        return manejarError(res, error);
    }
};
