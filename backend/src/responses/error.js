const error_response = (codigo, message) => {
    return {
        error: {
            code: codigo,
            message: message
        }
    };
}

export const error_bad_request = (codigo, message) => error_response(codigo, message);

export const error_unauthorized = (codigo, message) => error_response(codigo, message);

export const error_forbidden = (codigo, message) => error_response(codigo, message);

export const error_not_found = (codigo, message) => error_response(codigo, message);

export const error_conflict = (codigo, message) => error_response(codigo, message);

export const error_internal = (message) => error_response('ERROR_INTERNO', message);
