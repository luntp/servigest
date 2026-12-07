import {
    listarClientes,
    buscarClientePorId,
    crearCliente,
    actualizarCliente,
    desactivarCliente,
    listarTecnicos,
    buscarTecnicoPorId,
    crearTecnico,
    actualizarTecnico,
    desactivarTecnico,
    listarEspecialidades,
    buscarEspecialidadPorId,
    crearEspecialidad,
    actualizarEspecialidad,
    desactivarEspecialidad,
    listarCategorias,
    buscarCategoriaPorId,
    crearCategoria,
    actualizarCategoria,
    desactivarCategoria,
    listarParametros,
    buscarParametroPorClave,
    actualizarParametro
} from '../repositories/catalogos_repository.js';

export class ErrorCatalogo extends Error {
    constructor(status, code, message) {
        super(message);
        this.name = 'ErrorCatalogo';
        this.status = status;
        this.code = code;
    }
}

const DISPONIBILIDADES = ['disponible', 'ocupado', 'inactivo'];

const texto = (valor) => String(valor ?? '').trim();

const requerir = (valor, nombre, code) => {
    const resultado = texto(valor);
    if (!resultado) {
        throw new ErrorCatalogo(400, code, `El campo ${nombre} es obligatorio`);
    }
    return resultado;
};

const parsearId = (valor) => {
    const id = Number(valor);
    if (!Number.isInteger(id) || id < 1) {
        throw new ErrorCatalogo(400, 'ID_INVALIDO', 'El identificador debe ser un entero positivo');
    }
    return id;
};

const validarPaginacion = (query = {}) => {
    const page = query.page === undefined ? 1 : Number(query.page);
    const limit = query.limit === undefined ? 10 : Number(query.limit);

    if (!Number.isInteger(page) || page < 1) {
        throw new ErrorCatalogo(400, 'PAGINACION_INVALIDA', 'El parámetro page debe ser un entero mayor o igual a 1');
    }
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
        throw new ErrorCatalogo(400, 'PAGINACION_INVALIDA', 'El parámetro limit debe estar entre 1 y 50');
    }

    return { page, limit };
};

const filtroActivo = (valor) => {
    if (valor === undefined || valor === '') return undefined;
    if (valor === true || valor === 'true') return true;
    if (valor === false || valor === 'false') return false;
    throw new ErrorCatalogo(400, 'ACTIVO_INVALIDO', 'El parámetro activo debe ser true o false');
};

const validarBooleano = (valor, code) => {
    if (typeof valor !== 'boolean') {
        throw new ErrorCatalogo(400, code, 'El campo debe ser un valor booleano');
    }
    return valor;
};

const validarCorreo = (valor) => {
    const correo = texto(valor).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
        throw new ErrorCatalogo(400, 'CORREO_INVALIDO', 'Debe proporcionar un correo electrónico válido');
    }
    return correo;
};

const validarRuc = (valor) => {
    const ruc = texto(valor);
    if (!/^\d{13}$/.test(ruc)) {
        throw new ErrorCatalogo(400, 'RUC_INVALIDO', 'El RUC debe tener 13 dígitos');
    }
    return ruc;
};

const conflictar = (error, code, message) => {
    if (error && error.code === 'P2002') {
        throw new ErrorCatalogo(409, code, message);
    }
    throw error;
};

const filtrosComunes = (query) => {
    const { page, limit } = validarPaginacion(query);
    const filtros = {};
    const activo = filtroActivo(query.activo);

    if (activo !== undefined) filtros.activo = activo;
    if (query.busqueda) {
        filtros.OR = [
            { nombre: { contains: texto(query.busqueda) } },
            { correo: { contains: texto(query.busqueda) } }
        ];
    }

    return { filtros, page, limit };
};

const datosCliente = (datos = {}, parcial = false) => {
    const resultado = {};

    if (!parcial || datos.nombre !== undefined) {
        resultado.nombre = requerir(datos.nombre, 'nombre', 'NOMBRE_REQUERIDO');
    }
    if (!parcial || datos.ruc !== undefined) {
        resultado.ruc = validarRuc(datos.ruc);
    }
    if (!parcial || datos.correo !== undefined) {
        resultado.correo = validarCorreo(datos.correo);
    }
    if (!parcial || datos.telefono !== undefined) {
        resultado.telefono = requerir(datos.telefono, 'teléfono', 'TELEFONO_REQUERIDO');
    }
    if (!parcial || datos.sede !== undefined) {
        resultado.sede = requerir(datos.sede, 'sede', 'SEDE_REQUERIDA');
    }
    if (datos.activo !== undefined) {
        resultado.activo = validarBooleano(datos.activo, 'ACTIVO_INVALIDO');
    }

    return resultado;
};

const datosTecnico = async (datos = {}, parcial = false) => {
    const resultado = {};

    if (!parcial || datos.nombre !== undefined) {
        resultado.nombre = requerir(datos.nombre, 'nombre', 'NOMBRE_REQUERIDO');
    }
    if (!parcial || datos.correo !== undefined) {
        resultado.correo = validarCorreo(datos.correo);
    }
    if (!parcial || datos.telefono !== undefined) {
        resultado.telefono = requerir(datos.telefono, 'teléfono', 'TELEFONO_REQUERIDO');
    }
    if (!parcial || datos.especialidadId !== undefined) {
        const especialidadId = parsearId(datos.especialidadId);
        const especialidad = await buscarEspecialidadPorId(especialidadId);
        if (!especialidad || !especialidad.activo) {
            throw new ErrorCatalogo(404, 'ESPECIALIDAD_NO_ENCONTRADA', 'La especialidad especificada no existe o está inactiva');
        }
        resultado.especialidadId = especialidadId;
    }
    if (datos.disponibilidad !== undefined) {
        if (!DISPONIBILIDADES.includes(datos.disponibilidad)) {
            throw new ErrorCatalogo(
                400,
                'DISPONIBILIDAD_INVALIDA',
                `La disponibilidad debe ser una de: ${DISPONIBILIDADES.join(', ')}`
            );
        }
        resultado.disponibilidad = datos.disponibilidad;
    }
    if (datos.cargaMaxima !== undefined) {
        const carga = Number(datos.cargaMaxima);
        if (!Number.isInteger(carga) || carga < 1 || carga > 50) {
            throw new ErrorCatalogo(400, 'CARGA_MAXIMA_INVALIDA', 'La carga máxima debe estar entre 1 y 50');
        }
        resultado.cargaMaxima = carga;
    }
    if (datos.activo !== undefined) {
        resultado.activo = validarBooleano(datos.activo, 'ACTIVO_INVALIDO');
    }

    return resultado;
};

const datosEspecialidad = (datos = {}, parcial = false) => {
    const resultado = {};

    if (!parcial || datos.nombre !== undefined) {
        resultado.nombre = requerir(datos.nombre, 'nombre', 'NOMBRE_REQUERIDO');
    }
    if (!parcial || datos.descripcion !== undefined) {
        resultado.descripcion = requerir(datos.descripcion, 'descripción', 'DESCRIPCION_REQUERIDA');
    }
    if (datos.activo !== undefined) {
        resultado.activo = validarBooleano(datos.activo, 'ACTIVO_INVALIDO');
    }

    return resultado;
};

const datosCategoria = async (datos = {}, parcial = false) => {
    const resultado = {};

    if (!parcial || datos.nombre !== undefined) {
        resultado.nombre = requerir(datos.nombre, 'nombre', 'NOMBRE_REQUERIDO');
    }
    if (!parcial || datos.especialidadId !== undefined) {
        const especialidadId = parsearId(datos.especialidadId);
        const especialidad = await buscarEspecialidadPorId(especialidadId);
        if (!especialidad || !especialidad.activo) {
            throw new ErrorCatalogo(404, 'ESPECIALIDAD_NO_ENCONTRADA', 'La especialidad especificada no existe o está inactiva');
        }
        resultado.especialidadId = especialidadId;
    }
    if (datos.activo !== undefined) {
        resultado.activo = validarBooleano(datos.activo, 'ACTIVO_INVALIDO');
    }

    return resultado;
};

const verificarCambios = (resultado, code) => {
    if (Object.keys(resultado).length === 0) {
        throw new ErrorCatalogo(400, code, 'No se enviaron campos para actualizar');
    }
    return resultado;
};

export const servicioListarClientes = async ({ query = {} }) => {
    const { filtros, page, limit } = filtrosComunes(query);
    if (query.ruc) filtros.ruc = { contains: texto(query.ruc) };
    return listarClientes({ filtros, page, limit });
};

export const servicioObtenerCliente = async ({ id }) => {
    const cliente = await buscarClientePorId(parsearId(id));
    if (!cliente) {
        throw new ErrorCatalogo(404, 'CLIENTE_NO_ENCONTRADO', 'El cliente solicitado no existe');
    }
    return cliente;
};

export const servicioCrearCliente = async ({ datos = {} }) => {
    const resultado = datosCliente(datos);
    try {
        return await crearCliente(resultado);
    } catch (error) {
        return conflictar(error, 'RUC_DUPLICADO', 'Ya existe un cliente con ese RUC');
    }
};

export const servicioActualizarCliente = async ({ id, datos = {} }) => {
    const clienteId = parsearId(id);
    await servicioObtenerCliente({ id: clienteId });
    const resultado = verificarCambios(datosCliente(datos, true), 'SIN_CAMBIOS');
    try {
        return await actualizarCliente(clienteId, resultado);
    } catch (error) {
        return conflictar(error, 'RUC_DUPLICADO', 'Ya existe un cliente con ese RUC');
    }
};

export const servicioDesactivarCliente = async ({ id }) => {
    const clienteId = parsearId(id);
    await servicioObtenerCliente({ id: clienteId });
    return desactivarCliente(clienteId);
};

export const servicioListarTecnicos = async ({ query = {} }) => {
    const { filtros, page, limit } = filtrosComunes(query);
    if (query.especialidadId) filtros.especialidadId = parsearId(query.especialidadId);
    if (query.disponibilidad) {
        if (!DISPONIBILIDADES.includes(query.disponibilidad)) {
            throw new ErrorCatalogo(400, 'DISPONIBILIDAD_INVALIDA', 'La disponibilidad no es válida');
        }
        filtros.disponibilidad = query.disponibilidad;
    }
    return listarTecnicos({ filtros, page, limit });
};

export const servicioObtenerTecnico = async ({ id }) => {
    const tecnico = await buscarTecnicoPorId(parsearId(id));
    if (!tecnico) {
        throw new ErrorCatalogo(404, 'TECNICO_NO_ENCONTRADO', 'El técnico solicitado no existe');
    }
    return tecnico;
};

export const servicioCrearTecnico = async ({ datos = {} }) => {
    const resultado = await datosTecnico(datos);
    try {
        return await crearTecnico(resultado);
    } catch (error) {
        return conflictar(error, 'CORREO_DUPLICADO', 'Ya existe un técnico con ese correo');
    }
};

export const servicioActualizarTecnico = async ({ id, datos = {} }) => {
    const tecnicoId = parsearId(id);
    await servicioObtenerTecnico({ id: tecnicoId });
    const resultado = verificarCambios(await datosTecnico(datos, true), 'SIN_CAMBIOS');
    try {
        return await actualizarTecnico(tecnicoId, resultado);
    } catch (error) {
        return conflictar(error, 'CORREO_DUPLICADO', 'Ya existe un técnico con ese correo');
    }
};

export const servicioDesactivarTecnico = async ({ id }) => {
    const tecnicoId = parsearId(id);
    await servicioObtenerTecnico({ id: tecnicoId });
    return desactivarTecnico(tecnicoId);
};

export const servicioListarEspecialidades = async ({ query = {} }) => {
    const { filtros, page, limit } = filtrosComunes(query);
    return listarEspecialidades({ filtros, page, limit });
};

export const servicioObtenerEspecialidad = async ({ id }) => {
    const especialidad = await buscarEspecialidadPorId(parsearId(id));
    if (!especialidad) {
        throw new ErrorCatalogo(404, 'ESPECIALIDAD_NO_ENCONTRADA', 'La especialidad solicitada no existe');
    }
    return especialidad;
};

export const servicioCrearEspecialidad = async ({ datos = {} }) => {
    const resultado = datosEspecialidad(datos);
    try {
        return await crearEspecialidad(resultado);
    } catch (error) {
        return conflictar(error, 'ESPECIALIDAD_DUPLICADA', 'Ya existe una especialidad con ese nombre');
    }
};

export const servicioActualizarEspecialidad = async ({ id, datos = {} }) => {
    const especialidadId = parsearId(id);
    await servicioObtenerEspecialidad({ id: especialidadId });
    const resultado = verificarCambios(datosEspecialidad(datos, true), 'SIN_CAMBIOS');
    try {
        return await actualizarEspecialidad(especialidadId, resultado);
    } catch (error) {
        return conflictar(error, 'ESPECIALIDAD_DUPLICADA', 'Ya existe una especialidad con ese nombre');
    }
};

export const servicioDesactivarEspecialidad = async ({ id }) => {
    const especialidadId = parsearId(id);
    await servicioObtenerEspecialidad({ id: especialidadId });
    return desactivarEspecialidad(especialidadId);
};

export const servicioListarCategorias = async ({ query = {} }) => {
    const { filtros, page, limit } = filtrosComunes(query);
    if (query.especialidadId) filtros.especialidadId = parsearId(query.especialidadId);
    return listarCategorias({ filtros, page, limit });
};

export const servicioObtenerCategoria = async ({ id }) => {
    const categoria = await buscarCategoriaPorId(parsearId(id));
    if (!categoria) {
        throw new ErrorCatalogo(404, 'CATEGORIA_NO_ENCONTRADA', 'La categoría solicitada no existe');
    }
    return categoria;
};

export const servicioCrearCategoria = async ({ datos = {} }) => {
    const resultado = await datosCategoria(datos);
    try {
        return await crearCategoria(resultado);
    } catch (error) {
        return conflictar(error, 'CATEGORIA_DUPLICADA', 'Ya existe una categoría con ese nombre en la especialidad');
    }
};

export const servicioActualizarCategoria = async ({ id, datos = {} }) => {
    const categoriaId = parsearId(id);
    await servicioObtenerCategoria({ id: categoriaId });
    const resultado = verificarCambios(await datosCategoria(datos, true), 'SIN_CAMBIOS');
    try {
        return await actualizarCategoria(categoriaId, resultado);
    } catch (error) {
        return conflictar(error, 'CATEGORIA_DUPLICADA', 'Ya existe una categoría con ese nombre en la especialidad');
    }
};

export const servicioDesactivarCategoria = async ({ id }) => {
    const categoriaId = parsearId(id);
    await servicioObtenerCategoria({ id: categoriaId });
    return desactivarCategoria(categoriaId);
};

export const servicioListarParametros = async () => listarParametros();

export const servicioObtenerParametro = async ({ clave }) => {
    const parametro = await buscarParametroPorClave(texto(clave));
    if (!parametro) {
        throw new ErrorCatalogo(404, 'PARAMETRO_NO_ENCONTRADO', 'El parámetro solicitado no existe');
    }
    return parametro;
};

export const servicioActualizarParametro = async ({ clave, datos = {} }) => {
    const parametro = await servicioObtenerParametro({ clave });
    const valor = requerir(datos.valor, 'valor', 'VALOR_REQUERIDO');
    const descripcion = datos.descripcion !== undefined
        ? requerir(datos.descripcion, 'descripción', 'DESCRIPCION_REQUERIDA')
        : parametro.descripcion;

    return actualizarParametro(parametro.clave, { valor, descripcion });
};
