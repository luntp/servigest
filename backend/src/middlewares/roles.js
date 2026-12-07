import { error_unauthorized, error_forbidden } from '../responses/error.js';

export const requiereRoles = (...rolesPermitidos) => {
    return (req, res, next) => {
        if (!req.usuario) {
            return res.status(401).json(
                error_unauthorized('TOKEN_REQUERIDO', 'Debe autenticarse para realizar esta operación')
            );
        }

        if (!rolesPermitidos.includes(req.usuario.rol)) {
            return res.status(403).json(
                error_forbidden(
                    'ROL_NO_AUTORIZADO',
                    `El rol '${req.usuario.rol}' no tiene permisos para realizar esta operación`
                )
            );
        }

        return next();
    };
};
