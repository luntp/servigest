export const response_success = (data, mensaje, meta) => {
    const respuesta = {
        success: true,
        status_code: 200,
        message: mensaje,
        data: data
    };

    if (meta) respuesta.meta = meta;

    return respuesta;
}

export const response_created = (data, mensaje) => {
    return {
        success: true,
        status_code: 201,
        message: mensaje,
        data: data
    };
}
